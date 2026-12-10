import Pusher from 'pusher-js';

/**
 * Local Pusher-compatible WebSocket client talking to /realtime on our Express server.
 * Exposes the exact same subscribe / bind / unbind_all / unsubscribe / disconnect contract as pusher-js
 * so useRealtimeRoom.js stays identical in local mock mode and production Pusher mode.
 */
class LocalPusherChannel {
  constructor(name, client) {
    this.name = name;
    this.client = client;
    this.handlers = new Map();
  }

  bind(event, fn) {
    if (!this.handlers.has(event)) this.handlers.set(event, new Set());
    this.handlers.get(event).add(fn);
  }

  unbind_all() {
    this.handlers.clear();
  }

  emit(event, data) {
    const set = this.handlers.get(event);
    if (!set) return;
    set.forEach((fn) => fn(data));
  }
}

class LocalPusherClient {
  constructor(wsUrl) {
    this.channels = new Map();
    this.queue = [];
    this.closed = false;
    this.ws = new WebSocket(wsUrl);

    this.ws.addEventListener('open', () => {
      while (this.queue.length > 0 && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(this.queue.shift());
      }
    });

    this.ws.addEventListener('message', (ev) => {
      let frame;
      try {
        frame = JSON.parse(ev.data);
      } catch {
        return;
      }
      const ch = this.channels.get(frame.channel);
      if (ch) ch.emit(frame.event, frame.data);
    });
  }

  send(payload) {
    if (this.closed) return;
    const raw = JSON.stringify(payload);
    if (this.ws.readyState === WebSocket.OPEN) this.ws.send(raw);
    else this.queue.push(raw);
  }

  subscribe(channelName) {
    let ch = this.channels.get(channelName);
    if (!ch) {
      ch = new LocalPusherChannel(channelName, this);
      this.channels.set(channelName, ch);
    }
    this.send({ event: 'pusher:subscribe', data: { channel: channelName } });
    return ch;
  }

  unsubscribe(channelName) {
    this.channels.delete(channelName);
    this.send({ event: 'pusher:unsubscribe', data: { channel: channelName } });
  }

  disconnect() {
    this.closed = true;
    this.channels.forEach((ch) => ch.unbind_all());
    this.channels.clear();
    if (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING) {
      this.ws.close(1000, 'cleanup');
    }
  }
}

export function createRealtimeClient() {
  const key = import.meta.env.VITE_PUSHER_KEY;
  const cluster = import.meta.env.VITE_PUSHER_CLUSTER;
  if (key && cluster) {
    return new Pusher(key, { cluster });
  }
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return new LocalPusherClient(`${proto}//${window.location.host}/realtime`);
}
