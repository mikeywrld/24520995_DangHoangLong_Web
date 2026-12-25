import { useCallback, useEffect, useState } from 'react';
import Pusher from 'pusher-js';
import { PostSchema, type Post } from '../types/post';

export function useSocialFeed(initialPosts: Post[]) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [deduped, setDeduped] = useState(0);

  const upsertDelta = useCallback((rawDoc: unknown) => {
    const parsed = PostSchema.safeParse(rawDoc);
    if (!parsed.success) return;
    const doc = parsed.data;
    setPosts((prev) => {
      if (prev.some((p) => p._id === doc._id)) {
        setDeduped((c) => c + 1);
        return prev;
      }
      return [doc, ...prev];
    });
  }, []);

  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY as string | undefined;
    const cluster = import.meta.env.VITE_PUSHER_CLUSTER as string | undefined;
    if (!key || !cluster) return;

    const pusher = new Pusher(key, { cluster });
    const channel = pusher.subscribe('posts');
    channel.bind('inserted', (rawDoc: unknown) => upsertDelta(rawDoc));

    return () => {
      channel.unbind_all();
      pusher.unsubscribe('posts');
      pusher.disconnect();
    };
  }, [upsertDelta]);

  return { posts, deduped, upsertDelta };
}
