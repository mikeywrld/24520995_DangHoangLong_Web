import { EventEmitter } from 'node:events';
import mongoose from 'mongoose';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { AppealSignature } from '../models/AppealSignature.js';
import { Message } from '../models/Message.js';
import { AppealDraft } from '../models/AppealDraft.js';
import { SEED_REELS, SEED_MESSAGES } from '../data/seed.js';

/**
 * In-memory store used for local mock mode and automated tests.
 * - Validates every document with the SAME Mongoose 8 schemas (validateSync) as the real store.
 * - Emulates the compound unique index by throwing a MongoServerError-shaped E11000 error.
 * - Emulates MongoDB Change Streams with an EventEmitter emitting { operationType, fullDocument, documentKey }.
 * Node runs JS single-threaded, so each synchronous mutation below is atomic like $inc.
 */
class MemoryChangeStream extends EventEmitter {
  constructor(hub, collection) {
    super();
    this.collection = collection;
    this.listener = (change) => this.emit('change', structuredClone(change));
    hub.on(collection, this.listener);
    this.hub = hub;
    this.closed = false;
  }

  async close() {
    this.closed = true;
    this.hub.off(this.collection, this.listener);
    this.removeAllListeners();
  }
}

function duplicateKeyError(keyValue) {
  const err = new Error(`E11000 duplicate key error collection: appealsignatures index: reelId_1_voterHash_1 dup key`);
  err.name = 'MongoServerError';
  err.code = 11000;
  err.keyValue = keyValue;
  return err;
}

function materialise(Model, doc) {
  const instance = new Model(doc);
  const error = instance.validateSync();
  if (error) throw error;
  const now = new Date();
  // flattenObjectIds → plain hex strings (structuredClone would strip the ObjectId prototype otherwise)
  const obj = instance.toObject({ versionKey: false, flattenObjectIds: true });
  obj.createdAt = doc.createdAt ? new Date(doc.createdAt) : now;
  obj.updatedAt = now;
  return obj;
}

const clone = (v) => (v == null ? v : structuredClone(v));

export function createMemoryStore() {
  const hub = new EventEmitter();
  hub.setMaxListeners(100);
  const reels = new Map();
  const signatures = new Set();
  const messages = [];
  const drafts = [];

  const emit = (collection, operationType, fullDocument) =>
    hub.emit(collection, { operationType, fullDocument, documentKey: { _id: fullDocument._id } });

  return {
    kind: 'memory',

    async init() {
      SEED_REELS.forEach((seed, i) => {
        const reel = materialise(EvidenceReel, { ...seed, createdAt: new Date(Date.UTC(2026, 8, 20 + i)) });
        reels.set(String(reel._id), reel);
      });
      SEED_MESSAGES.forEach((seed) => messages.push(materialise(Message, seed)));
    },

    async close() {
      hub.removeAllListeners();
    },

    async listReels({ player, stage } = {}) {
      return [...reels.values()]
        .filter((r) => (!player || r.player === player) && (!stage || r.stage === stage))
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(clone);
    },

    async getReel(id) {
      return clone(reels.get(String(id)) ?? null);
    },

    async signAndEndorse(reelId, voterHash) {
      const reel = reels.get(String(reelId));
      if (!reel) return null;
      materialise(AppealSignature, { reelId, voterHash }); // schema validation
      const key = `${reelId}:${voterHash}`;
      if (signatures.has(key)) throw duplicateKeyError({ reelId, voterHash });
      signatures.add(key);
      // Atomic increment equivalent of { $inc: { endorsements: 1 } }
      reel.endorsements += 1;
      reel.updatedAt = new Date();
      emit('reels', 'update', reel);
      return clone(reel);
    },

    async listMessages(roomId, limit = 50) {
      return messages
        .filter((m) => m.roomId === roomId)
        .slice(-limit)
        .map(clone);
    },

    async createMessage(doc) {
      const message = materialise(Message, doc);
      messages.push(message);
      emit('messages', 'insert', message);
      return clone(message);
    },

    async createDraft(doc) {
      const draft = materialise(AppealDraft, doc);
      drafts.push(draft);
      return clone(draft);
    },

    async countSignatures() {
      return signatures.size;
    },

    watchMessages() {
      return new MemoryChangeStream(hub, 'messages');
    },

    watchReels() {
      return new MemoryChangeStream(hub, 'reels');
    },

    isValidId: (id) => mongoose.isValidObjectId(id),
  };
}
