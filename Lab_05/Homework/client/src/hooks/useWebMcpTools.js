import { useEffect, useRef } from 'react';
import { z } from 'zod';
import { api } from '../lib/api.js';
import { ensureModelContext } from '../agent/webmcpRuntime.js';
import { useAppDispatch } from '../context/AppProvider.jsx';

const objectIdSchema = z.string().regex(/^[a-f0-9]{24}$/i, 'reelId must be a 24-hex ObjectId');

const draftSchema = z.object({
  reelId: objectIdSchema,
  title: z.string().min(5, 'Title must be at least 5 chars').max(120),
  body: z.string().min(20, 'Body must be at least 20 chars').max(2000),
});

const chatSchema = z.object({
  roomId: z.enum(['appeal-hub', 'hen-ho']),
  message: z.string().min(1).max(1000),
});

/**
 * Registers the 3 HW2 WebMCP tools + Sprint 3 sendSupportMessage on navigator.modelContext.
 * - Read tools: queryEvidenceTelemetry, compareBanTimeline (readOnlyHint: true)
 * - Mutating tools: draftCommunityAppeal, sendSupportMessage (readOnlyHint: false)
 *   Validate payload via Zod AND await client.requestUserInteraction() BEFORE any network write.
 * - Cleans up every tool via unregisterTool() on unmount.
 */
export function useWebMcpTools({ token }) {
  const dispatch = useAppDispatch();
  const tokenRef = useRef(token);
  tokenRef.current = token;

  useEffect(() => {
    const mc = ensureModelContext();
    if (!mc) return undefined;

    const log = (tool, status, detail) =>
      dispatch({
        type: 'AGENT_LOG',
        payload: { id: crypto.randomUUID(), at: new Date().toISOString(), tool, status, detail },
      });

    const tools = [
      {
        name: 'queryEvidenceTelemetry',
        description: 'Returns 60fps stability badge, vertical weapon recoil degrees, std-dev & audio-video sync offset.',
        readOnlyHint: true,
        annotations: { readOnlyHint: true },
        inputSchema: {
          type: 'object',
          properties: { reelId: { type: 'string', description: '24-character MongoDB ObjectId of the reel' } },
          required: ['reelId'],
        },
        execute: async (params) => {
          const reelId = objectIdSchema.parse(params?.reelId);
          const data = await api.getTelemetry(reelId);
          log('queryEvidenceTelemetry', 'ok', `${data.player} · ${data.fps}fps (${data.fpsStability})`);
          return data;
        },
      },
      {
        name: 'compareBanTimeline',
        description: 'Compares Sept 23, 2026 anti-cheat server ban timestamps against 60fps handcam POV proof window.',
        readOnlyHint: true,
        annotations: { readOnlyHint: true },
        inputSchema: {
          type: 'object',
          properties: { reelId: { type: 'string', description: '24-character MongoDB ObjectId of the reel' } },
          required: ['reelId'],
        },
        execute: async (params) => {
          const reelId = objectIdSchema.parse(params?.reelId);
          const data = await api.getBanTimeline(reelId);
          log('compareBanTimeline', 'ok', `${data.player} · verdict=${data.verdict}`);
          return data;
        },
      },
      {
        name: 'draftCommunityAppeal',
        description: 'Stages a community appeal draft with server-verified telemetry. Requires explicit human consent.',
        readOnlyHint: false,
        annotations: { readOnlyHint: false, consequentialHint: true },
        inputSchema: {
          type: 'object',
          properties: {
            reelId: { type: 'string' },
            title: { type: 'string', minLength: 5, maxLength: 120 },
            body: { type: 'string', minLength: 20, maxLength: 2000 },
          },
          required: ['reelId', 'title', 'body'],
        },
        execute: async (params, client) => {
          const parsed = draftSchema.parse(params);
          if (!tokenRef.current) throw new Error('Sign in first to stage an appeal draft');
          if (!client?.requestUserInteraction) {
            throw new Error('Consent gate unavailable – refusing silent mutation');
          }
          await client.requestUserInteraction({
            type: 'confirm',
            reason: `Stage public appeal draft "${parsed.title}" for reel ${parsed.reelId}?`,
          });
          const saved = await api.stageAppealDraft({ ...parsed, via: 'webmcp-agent' }, tokenRef.current);
          log('draftCommunityAppeal', 'approved', `Staged draft ${saved._id}`);
          return saved;
        },
      },
      {
        name: 'sendSupportMessage',
        description: 'Posts a verified support message to a chat room. Requires explicit human consent.',
        readOnlyHint: false,
        annotations: { readOnlyHint: false, consequentialHint: true },
        inputSchema: {
          type: 'object',
          properties: {
            roomId: { type: 'string', enum: ['appeal-hub', 'hen-ho'] },
            message: { type: 'string', minLength: 1, maxLength: 1000 },
          },
          required: ['roomId', 'message'],
        },
        execute: async (params, client) => {
          const parsed = chatSchema.parse(params);
          if (!tokenRef.current) throw new Error('Sign in first to post a chat message');
          if (!client?.requestUserInteraction) {
            throw new Error('Consent gate unavailable – refusing silent mutation');
          }
          await client.requestUserInteraction({
            type: 'confirm',
            reason: `Post agent message to room "${parsed.roomId}": "${parsed.message}"?`,
          });
          const saved = await api.postMessage(
            parsed.roomId,
            { text: parsed.message, via: 'webmcp-agent' },
            tokenRef.current,
          );
          log('sendSupportMessage', 'approved', `Posted to #${parsed.roomId}`);
          return saved;
        },
      },
    ];

    tools.forEach((t) => mc.registerTool(t));

    return () => {
      tools.forEach((t) => mc.unregisterTool(t.name));
    };
  }, [dispatch]);
}
