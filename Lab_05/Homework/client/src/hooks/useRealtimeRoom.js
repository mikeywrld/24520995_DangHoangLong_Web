import { useEffect } from 'react';
import { useAppDispatch } from '../context/AppProvider.jsx';
import { createRealtimeClient } from '../lib/realtimeClient.js';

/**
 * Leak-free WebSocket hook (Slide 26 contract).
 * Dependency array is strictly [roomId, dispatch, factory] — NEVER [messages].
 * Always unbinds, unsubscribes, and disconnects on room change or unmount.
 */
export function useRealtimeRoom(roomId, factory = createRealtimeClient) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!roomId) return undefined;
    const pusher = factory();
    const channelName = `room-${roomId}`;
    const channel = pusher.subscribe(channelName);

    channel.bind('new-message', (data) => {
      dispatch({ type: 'APPEND_MESSAGE', payload: data });
    });

    // Mandatory teardown: prevents socket accumulation across room switches & remounts
    return () => {
      channel.unbind_all();
      pusher.unsubscribe(channelName);
      pusher.disconnect();
    };
  }, [roomId, dispatch, factory]);
}

/** Subscribes to live endorsement updates fanned out by the server's reels Change Stream. */
export function useTelemetryStream(factory = createRealtimeClient) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const pusher = factory();
    const channel = pusher.subscribe('room-telemetry');

    channel.bind('evidence-updated', (event) => {
      if (event?.document?._id) {
        dispatch({ type: 'EVIDENCE_UPDATED', payload: event.document });
      }
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe('room-telemetry');
      pusher.disconnect();
    };
  }, [dispatch, factory]);
}
