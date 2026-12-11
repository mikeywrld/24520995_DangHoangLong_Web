import { useCallback, useEffect, useState } from 'react';
import Pusher from 'pusher-js';
import { PostSchema, type Post } from '../types/post';

export function useSocialFeed(initialPosts: Post[]) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [refetchCount] = useState<number>(0);
  const [dedupedCount, setDedupedCount] = useState<number>(0);

  // Delta-state merge with atomic _id deduplication (never refetches full /posts)
  const mergeDeltaPost = useCallback((rawDoc: unknown) => {
    const parsed = PostSchema.safeParse(rawDoc);
    if (!parsed.success) return;
    const doc = parsed.data;

    setPosts((prev) => {
      if (prev.some((p) => p._id === doc._id)) {
        setDedupedCount((c) => c + 1);
        return prev;
      }
      return [doc, ...prev];
    });
  }, []);

  useEffect(() => {
    const pusherKey = import.meta.env.VITE_PUSHER_KEY as string | undefined;
    const pusherCluster = import.meta.env.VITE_PUSHER_CLUSTER as
      | string
      | undefined;

    if (!pusherKey || !pusherCluster) {
      return;
    }

    const pusher = new Pusher(pusherKey, { cluster: pusherCluster });
    const channel = pusher.subscribe('posts');

    channel.bind('inserted', (rawDoc: unknown) => {
      mergeDeltaPost(rawDoc);
    });

    // Clean resource teardown on unmount (Slide 8 & 23)
    return () => {
      channel.unbind_all();
      pusher.unsubscribe('posts');
      pusher.disconnect();
    };
  }, [mergeDeltaPost]);

  return { posts, refetchCount, dedupedCount, mergeDeltaPost };
}
