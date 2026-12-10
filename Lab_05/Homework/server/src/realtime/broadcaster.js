import Pusher from 'pusher';
import { createLocalHub } from './localHub.js';

/** Returns a broadcaster with a uniform { mode, attach(server), trigger(channel, event, data), stats(), close() } API. */
export function createBroadcaster(config) {
  if (config.realtimeMode === 'pusher') {
    const pusher = new Pusher(config.pusher); // keys come from process.env only
    return {
      mode: 'pusher',
      attach() {},
      trigger: (channel, event, data) => pusher.trigger(channel, event, data),
      stats: () => ({ provider: 'pusher', note: 'Inspect connections in the Pusher dashboard' }),
      close: async () => {},
    };
  }
  return createLocalHub();
}
