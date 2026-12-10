import { WebSocketServer } from 'ws';

/**
 * Pusher-compatible WebSocket hub for LOCAL MOCK MODE.
 * Wire protocol mirrors Pusher Channels:
 *   client → { event: 'pusher:subscribe' | 'pusher:unsubscribe', data: { channel } }
 *   server → { event, channel, data }
 * so the React hook keeps the exact same subscribe/bind/unbind_all/unsubscribe/disconnect contract.
 */
export function createLocalHub({ path = '/realtime' } = {}) {
  const channels = new Map(); // channel → Set<ws>
  let wss = null;
  let totalConnections = 0;

  const leave = (ws, channel) => {
    const set = channels.get(channel);
    if (!set) return;
    set.delete(ws);
    if (set.size === 0) channels.delete(channel);
  };

  return {
    mode: 'local-ws',

    attach(server) {
      wss = new WebSocketServer({ server, path, maxPayload: 16 * 1024 });
      wss.on('connection', (ws) => {
        totalConnections += 1;
        ws.subscriptions = new Set();
        ws.send(JSON.stringify({ event: 'pusher:connection_established', data: { socket_id: `local.${totalConnections}` } }));

        ws.on('message', (raw) => {
          let msg;
          try {
            msg = JSON.parse(String(raw));
          } catch {
            return;
          }
          const channel = typeof msg?.data?.channel === 'string' ? msg.data.channel.slice(0, 100) : null;
          if (!channel) return;
          if (msg.event === 'pusher:subscribe') {
            if (!channels.has(channel)) channels.set(channel, new Set());
            channels.get(channel).add(ws);
            ws.subscriptions.add(channel);
            ws.send(JSON.stringify({ event: 'pusher_internal:subscription_succeeded', channel, data: {} }));
          } else if (msg.event === 'pusher:unsubscribe') {
            leave(ws, channel);
            ws.subscriptions.delete(channel);
          }
        });

        ws.on('close', () => {
          ws.subscriptions.forEach((channel) => leave(ws, channel));
        });
      });
    },

    async trigger(channel, event, data) {
      const set = channels.get(channel);
      if (!set) return;
      const frame = JSON.stringify({ event, channel, data });
      set.forEach((ws) => {
        if (ws.readyState === ws.OPEN) ws.send(frame);
      });
    },

    stats() {
      return {
        activeSockets: wss ? wss.clients.size : 0,
        totalConnections,
        channels: Object.fromEntries([...channels].map(([name, set]) => [name, set.size])),
      };
    },

    async close() {
      if (!wss) return;
      wss.clients.forEach((ws) => ws.terminate());
      await new Promise((resolve) => wss.close(resolve));
    },
  };
}
