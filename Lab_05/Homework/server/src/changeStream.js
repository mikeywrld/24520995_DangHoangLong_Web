/**
 * MongoDB Change Streams → realtime broadcaster.
 * Route handlers NEVER broadcast directly; every fan-out originates from a database change event,
 * so a write made by any server instance (or Mongo shell) reaches every subscribed client.
 */
export function startChangeStreams({ store, broadcaster, logger = console }) {
  const streams = new Set();
  let stopped = false;

  function watchWithRecovery(name, open, onChange) {
    let resumeToken = null;
    let attempt = 0;

    const connect = () => {
      if (stopped) return;
      const stream = open(resumeToken ? { resumeAfter: resumeToken } : {});
      streams.add(stream);

      stream.on('change', async (change) => {
        attempt = 0;
        resumeToken = change._id ?? resumeToken;
        try {
          await onChange(change);
        } catch (err) {
          logger.error(`[changeStream:${name}] broadcast failed:`, err.message);
        }
      });

      stream.on('error', async (err) => {
        logger.error(`[changeStream:${name}] error – reconnecting:`, err.message);
        streams.delete(stream);
        await stream.close().catch(() => {});
        const delay = Math.min(30_000, 500 * 2 ** attempt++);
        setTimeout(connect, delay).unref?.();
      });
    };

    connect();
  }

  watchWithRecovery('messages', (opts) => store.watchMessages(opts), async ({ operationType, fullDocument: doc }) => {
    if (operationType !== 'insert' || !doc) return;
    await broadcaster.trigger(`room-${doc.roomId}`, 'new-message', {
      _id: String(doc._id), // stable React key
      roomId: doc.roomId,
      text: doc.text,
      senderUid: doc.senderUid,
      senderName: doc.senderName,
      role: doc.role,
      createdAt: new Date(doc.createdAt).toISOString(),
    });
  });

  watchWithRecovery('reels', (opts) => store.watchReels(opts), async ({ operationType, fullDocument: doc }) => {
    if (!['insert', 'update'].includes(operationType) || !doc) return;
    await broadcaster.trigger('room-telemetry', 'evidence-updated', {
      operationType,
      document: { _id: String(doc._id), endorsements: doc.endorsements },
    });
  });

  return {
    async stop() {
      stopped = true;
      await Promise.all([...streams].map((s) => s.close().catch(() => {})));
      streams.clear();
    },
  };
}
