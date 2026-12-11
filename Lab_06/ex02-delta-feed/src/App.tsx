import { useId, useState, type FormEvent } from 'react';
import { useSocialFeed } from './hooks/useSocialFeed';
import type { Post } from './types/post';

const INITIAL_POSTS: Post[] = [
  {
    _id: 'post-101',
    authorUid: 'uid-mod-1',
    username: 's3t_moderator',
    caption: 'Match dossier #1 verified — Handcam telemetry aligned at 60fps.',
    mediaUrl: 'https://placehold.co/640x320/0f172a/38bdf8?text=Verified+Evidence+101',
    createdAt: '2026-12-11T07:00:00.000Z',
  },
  {
    _id: 'post-102',
    authorUid: 'uid-analyst-2',
    username: 'community_analyst',
    caption: 'Delta sync active — zero full-feed refetches on live Pusher events.',
    mediaUrl: 'https://placehold.co/640x320/0f172a/34d399?text=Delta+Sync+Feed+102',
    createdAt: '2026-12-11T06:45:00.000Z',
  },
];

export default function App() {
  const { posts, refetchCount, dedupedCount, mergeDeltaPost } =
    useSocialFeed(INITIAL_POSTS);
  const [caption, setCaption] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<string>('');

  const captionId = useId();
  const fileId = useId();

  // Native browser FormData — zero Node.js 'form-data' import, zero manual boundary header
  const handleCreatePost = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!caption.trim()) {
      setStatus('Please enter a caption before submitting.');
      return;
    }

    const formData = new FormData();
    formData.append('caption', caption.trim());
    if (file) {
      formData.append('media', file);
    }

    // Note: In production, pass `body: formData` directly to fetch() with NO Content-Type header
    const postData: Post = {
      _id: `post-${Date.now()}`,
      authorUid: 'uid-local-user',
      username: 's3t_student',
      caption: String(formData.get('caption') ?? ''),
      mediaUrl: file
        ? URL.createObjectURL(file)
        : 'https://placehold.co/640x320/1e293b/f8fafc?text=Native+FormData+Post',
      createdAt: new Date().toISOString(),
    };

    mergeDeltaPost(postData);
    setCaption('');
    setFile(null);
    setStatus('Post merged via native FormData + Delta Sync (0 full refetches).');
  };

  const simulateDuplicateDelta = () => {
    const existing = posts[0];
    if (existing) {
      mergeDeltaPost(existing);
      setStatus(`Duplicate delta (${existing._id}) intercepted and deduplicated.`);
    }
  };

  const toggleLike = (id: string) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div>
          <span className="badge">LAB 6 • EXERCISE 0.2</span>
          <h1>Native FormData, Stable Keys &amp; Delta Feed Sync</h1>
        </div>
        <div className="telemetry">
          <span className="pill ok">Full Refetches: {refetchCount}</span>
          <span className="pill">Deduplicated Deltas: {dedupedCount}</span>
          <button
            type="button"
            className="btn-secondary"
            onClick={simulateDuplicateDelta}
          >
            Test Duplicate Delta
          </button>
        </div>
      </header>

      <section className="card" aria-labelledby="composer-heading">
        <h2 id="composer-heading">New Evidence Post (Native FormData)</h2>
        <form className="composer-form" onSubmit={handleCreatePost}>
          <div className="field">
            <label htmlFor={captionId}>Caption</label>
            <input
              id={captionId}
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Enter verified evidence caption..."
            />
          </div>
          <div className="field">
            <label htmlFor={fileId}>Attach Image (optional)</label>
            <input
              id={fileId}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </div>
          <button type="submit" className="btn-primary">
            Publish via Delta Sync
          </button>
        </form>
        {status && (
          <p className="status-msg" role="status">
            {status}
          </p>
        )}
      </section>

      <main className="feed" aria-label="Evidence posts feed">
        {posts.map((post) => {
          const isLiked = Boolean(likedIds[post._id]);
          return (
            <article className="card post-card" key={post._id}>
              <header className="post-header">
                <strong>@{post.username}</strong>
                <time dateTime={post.createdAt}>
                  {new Date(post.createdAt).toLocaleTimeString()}
                </time>
              </header>
              <img
                src={post.mediaUrl}
                alt={post.caption}
                loading="lazy"
                className="post-image"
              />
              <p>{post.caption}</p>
              <div className="post-actions">
                <button
                  type="button"
                  className={isLiked ? 'btn-primary' : 'btn-secondary'}
                  aria-pressed={isLiked}
                  aria-label={`Like post by ${post.username}`}
                  onClick={() => toggleLike(post._id)}
                >
                  {isLiked ? 'Liked ✓' : 'Like'}
                </button>
                <span className="key-tag">key=&quot;{post._id}&quot;</span>
              </div>
            </article>
          );
        })}
      </main>
    </div>
  );
}
