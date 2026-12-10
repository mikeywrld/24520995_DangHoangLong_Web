import { useEffect, useId, useState } from 'react';
import { Menu, Send, Radio } from 'lucide-react';
import { useAppDispatch, useAppState } from '../context/AppProvider.jsx';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom.js';
import { api } from '../lib/api.js';
import '../styles/ChatWorkspace.css';

const ROOMS = [
  { roomId: 'appeal-hub', name: 'Community Appeal Hub', topic: '#JusticeForHimassTanVuu verification' },
  { roomId: 'hen-ho', name: 'Hen Ho Nhung Khong Yeu', topic: 'Khiem & Huong Giang tactical room' },
];

/**
 * HW3: Multi-Room Real-Time Chat Workspace (Slide 32 contract).
 * - Scoped MongoDB Change Streams + leak-free useRealtimeRoom(activeRoom)
 * - @container query drawer switching at 600px with aria-expanded
 * - WCAG 2.2 AA: >=44x44px touch targets, aria-live="polite", >=4.5:1 bubble contrast
 */
export function ChatWorkspacePage() {
  const { activeRoom, messages, messagesStatus, drawerOpen, auth } = useAppState();
  const dispatch = useAppDispatch();
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [activeSockets, setActiveSockets] = useState(null);
  const inputId = useId();

  useRealtimeRoom(activeRoom);

  useEffect(() => {
    const controller = new AbortController();
    api
      .listMessages(activeRoom, controller.signal)
      .then((list) => {
        if (!controller.signal.aborted) {
          dispatch({ type: 'SET_MESSAGES', payload: { roomId: activeRoom, messages: list } });
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      });
    return () => controller.abort();
  }, [activeRoom, dispatch]);

  const checkSockets = async () => {
    try {
      const h = await api.health();
      setActiveSockets(h.sockets?.activeSockets ?? null);
    } catch {
      setActiveSockets(null);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    if (!auth.token) {
      setError('Sign in first (Bearer token required – server returns HTTP 401 without auth).');
      return;
    }
    setSending(true);
    setError('');
    try {
      await api.postMessage(activeRoom, { text, via: 'human' }, auth.token);
      setDraft('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const currentRoom = ROOMS.find((r) => r.roomId === activeRoom) || ROOMS[0];

  return (
    <section className="chat-workspace-container" aria-labelledby="hw3-heading">
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.85rem' }}>
        <div>
          <h1 id="hw3-heading" style={{ margin: 0, fontSize: '1.35rem' }}>
            Multi-Room Real-Time Chat
          </h1>
          <p className="muted" style={{ margin: '0.2rem 0 0' }}>
            Active: <strong>{currentRoom.name}</strong> · {currentRoom.topic}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn drawer-toggle"
            aria-expanded={drawerOpen}
            aria-controls="room-drawer"
            aria-label="Toggle rooms drawer"
            onClick={() => dispatch({ type: 'TOGGLE_DRAWER' })}
          >
            <Menu size={18} aria-hidden="true" />
            <span>Rooms</span>
          </button>
          <button type="button" className="btn" onClick={checkSockets}>
            <Radio size={16} aria-hidden="true" />
            <span>{activeSockets !== null ? `Sockets: ${activeSockets}` : 'Check WebSockets'}</span>
          </button>
        </div>
      </div>

      <div className="chat-grid">
        <aside
          id="room-drawer"
          className="card chat-drawer"
          aria-label="Chat rooms"
          aria-expanded={drawerOpen}
        >
          <h2 style={{ margin: '0 0 0.35rem', fontSize: '1rem' }}>Channels</h2>
          {ROOMS.map((room) => (
            <button
              key={room.roomId}
              type="button"
              className="room-btn"
              aria-current={room.roomId === activeRoom ? 'true' : undefined}
              onClick={() => dispatch({ type: 'SET_ROOM', payload: room.roomId })}
            >
              <strong>{room.name}</strong>
              <span style={{ fontSize: '0.8rem', opacity: 0.9 }}>{room.topic}</span>
            </button>
          ))}
        </aside>

        <div className="card chat-main">
          <div className="chat-log" role="log" aria-live="polite" aria-label="Room messages">
            {messagesStatus === 'loading' && <p className="muted">Loading room history…</p>}
            {messages.map((msg) => (
              <div key={msg._id} className="chat-bubble">
                <div className="chat-bubble-meta">
                  <strong>{msg.senderName}</strong>
                  <span className="badge badge-info">{msg.role}</span>
                  <span>{new Date(msg.createdAt).toLocaleTimeString()}</span>
                </div>
                <div>{msg.text}</div>
              </div>
            ))}
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <form className="chat-composer" onSubmit={handleSend}>
            <label className="sr-only" htmlFor={inputId}>
              Message for {currentRoom.name}
            </label>
            <input
              id={inputId}
              className="input"
              placeholder={
                auth.status === 'signed-in'
                  ? `Message #${currentRoom.roomId}…`
                  : 'Sign in at the top bar to post messages…'
              }
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button
              type="submit"
              className="btn btn-primary chat-send-btn"
              aria-label="Send message"
              disabled={sending}
            >
              <Send size={18} aria-hidden="true" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
