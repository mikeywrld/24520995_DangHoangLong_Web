import mongoose from 'mongoose';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { AppealSignature } from '../models/AppealSignature.js';
import { Message } from '../models/Message.js';
import { AppealDraft } from '../models/AppealDraft.js';
import { SEED_REELS, SEED_MESSAGES } from '../data/seed.js';

/**
 * Production store: Mongoose 8 + MongoDB. Change Streams require a replica set (MongoDB Atlas works out of the box).
 */
export function createMongoStore(uri) {
  return {
    kind: 'mongoose-8',

    async init() {
      if (!uri) throw new Error('MONGODB_URI missing (set USE_MEMORY_STORE=true for local mock mode)');
      // Mongoose 8: no useNewUrlParser / useUnifiedTopology flags
      await mongoose.connect(uri);
      await Promise.all([EvidenceReel.syncIndexes(), AppealSignature.syncIndexes(), Message.syncIndexes()]);
      if ((await EvidenceReel.estimatedDocumentCount()) === 0) await EvidenceReel.insertMany(SEED_REELS);
      if ((await Message.estimatedDocumentCount()) === 0) await Message.insertMany(SEED_MESSAGES);
    },

    async close() {
      await mongoose.disconnect();
    },

    async listReels({ player, stage } = {}) {
      const filter = {};
      if (player) filter.player = player;
      if (stage) filter.stage = stage;
      return EvidenceReel.find(filter).sort({ createdAt: -1 }).lean();
    },

    async getReel(id) {
      return EvidenceReel.findById(id).lean();
    },

    async signAndEndorse(reelId, voterHash) {
      if (!(await EvidenceReel.exists({ _id: reelId }))) return null;
      // 1. Insert attempt – throws MongoServerError code 11000 on duplicate (compound unique index)
      await AppealSignature.create({ reelId, voterHash });
      // 2. Atomic counter – never read-modify-write
      return EvidenceReel.findByIdAndUpdate(
        reelId,
        { $inc: { endorsements: 1 } },
        { new: true, runValidators: true },
      ).lean();
    },

    async listMessages(roomId, limit = 50) {
      const docs = await Message.find({ roomId }).sort({ createdAt: -1 }).limit(limit).lean();
      return docs.reverse();
    },

    async createMessage(doc) {
      const created = await Message.create(doc);
      return created.toObject({ versionKey: false });
    },

    async createDraft(doc) {
      const created = await AppealDraft.create(doc);
      return created.toObject({ versionKey: false });
    },

    async countSignatures() {
      return AppealSignature.estimatedDocumentCount();
    },

    watchMessages(options = {}) {
      return Message.watch([{ $match: { operationType: 'insert' } }], options);
    },

    watchReels(options = {}) {
      return EvidenceReel.watch([{ $match: { operationType: { $in: ['insert', 'update'] } } }], {
        fullDocument: 'updateLookup',
        ...options,
      });
    },

    isValidId: (id) => mongoose.isValidObjectId(id),
  };
}
