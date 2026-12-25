import { useId, useState, type FormEvent } from 'react';
import { EvidencePostCard } from './components/EvidencePostCard';
import { StoriesStrip } from './components/StoriesStrip';
import { useSocialFeed } from './hooks/useSocialFeed';
import { PostSchema, type Post, type Story } from './types/post';

const INCIDENT_STORIES: Story[] = [
  {
    id: 'st-1',
    player: 'Himass POV',
    tag: 'HANDCAM 60FPS',
    summary: 'Raw 60fps handcam sync log — zero macro anomaly',
    timestamp: '2m ago',
  },
  {
    id: 'st-2',
    player: 'TanVuu Dossier',
    tag: 'VERIFIED LOG',
    summary: 'Tournament server tick dump + replay hash',
    timestamp: '9m ago',
  },
  {
    id: 'st-3',
    player: 'S3T Audit',
    tag: 'MOD CHECK',
    summary: 'Signed R2/Cloudinary CDN hashes validated',
    timestamp: '18m ago',
  },
];

const INITIAL_POSTS: Post[] = [
  {
    _id: 'ev-9001',
    authorUid: 'uid-mod-s3t',
    username: 's3t_moderator',
    caption:
      '#JusticeForHimassTanVuu — Frame-by-frame recoil telemetry confirms legitimate manual spray control.',
    mediaUrl:
      'https://placehold.co/720x360/0f172a/38bdf8?text=%23JusticeForHimassTanVuu+Dossier+%239001',
    verifiedCount: 42,
    createdAt: '2026-12-25T09:15:00.000Z',
  },
  {
    _id: 'ev-9002',
    authorUid: 'uid-analyst-02',
    username: 'esports_forensics',
    caption:
      'Server-side packet capture archived via signed direct upload (zero GridFS, TTL 120s).',
    mediaUrl:
      'https://placehold.co/720x360/0f172a/34d399?text=Signed+CDN+Evidence+%239002',
    verifiedCount: 27,
    createdAt: '2026-12-25T08:40:00.000Z',
  },
];

export default function App() {
  const { posts, deduped, upsertDelta } = useSocialFeed(INITIAL_POSTS);
  const [activeStory, setActiveStory] = useState(INCIDENT_STORIES[0]?.id ?? 'st-1');
  const [caption, setCaption] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);

  const captionId = useId();
  const fileId = useId();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (caption.trim().length < 3) {
      setError('Caption must be at least 3 characters.');
      return;
    }
    if (file && file.size > 5 * 1024 * 1024) {
      setError('File exceeds 5MB limit.');
      return;
    }

    setUploading(true);
    setProgress(25);

    // Native browser FormData — zero Node.js 'form-data' import
    const formData = new FormData();
    formData.append('caption', caption.trim());
    if (file) formData.append('file', file);

    // Simulate signed direct upload progress + optimistic delta update
    await new Promise((r) => setTimeout(r, 180));
    setProgress(70);
    await new Promise((r) => setTimeout(r, 180));
    setProgress(100);

    const newPost = PostSchema.parse({
      _id: `ev-${Date.now()}`,
      authorUid: 'uid-24520995',
      username: 'danghoanglong',
      caption: String(formData.get('caption') ?? ''),
      mediaUrl: file
        ? URL.createObjectURL(file)
        : 'https://placehold.co/720x360/1e293b/38bdf8?text=Direct+Signed+Upload+Verified',
      verifiedCount: 1,
      createdAt: new Date().toISOString(),
    });

    upsertDelta(newPost);
    setCaption('');
    setFile(null);
    setUploading(false);
    setStatus('Uploaded via Signed Direct Pipeline & merged via Delta Sync.');
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div>
          <span className="badge">LAB 6 • HOMEWORK 1</span>
          <h1>#JusticeForHimassTanVuu Media Social Platform</h1>
        </div>
        <div className="meta-pills">
          <span className="pill ok">React 19 + TS Strict + Zod</span>
          <span className="pill">Posts: {posts.length}</span>
          <span className="pill">Deduped: {deduped}</span>
        </div>
      </header>

      <StoriesStrip
        stories={INCIDENT_STORIES}
        activeId={activeStory}
        onSelect={setActiveStory}
      />

      <section className="upload-panel" aria-labelledby="upload-title">
        <h2 id="upload-title">Submit Verified Evidence (Signed Direct Upload)</h2>
        <form className="upload-form" onSubmit={(e) => void handleSubmit(e)}>
          <div className="field">
            <label htmlFor={captionId}>Evidence Caption</label>
            <input
              id={captionId}
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Describe match timestamp, clip hash, or dossier note..."
            />
          </div>
          <div className="field">
            <label htmlFor={fileId}>Attach Media (JPEG / PNG / WebP, max 5MB)</label>
            <input
              id={fileId}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              disabled={uploading}
            />
          </div>
          <div className="upload-footer">
            <button type="submit" className="btn-primary" disabled={uploading}>
              {uploading ? `Uploading ${progress}%...` : 'Sign & Publish Evidence'}
            </button>
            <div
              className="progress-track"
              role="progressbar"
              aria-label="Evidence upload progress"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </form>
        {status && (
          <p className="ok-msg" role="status">
            {status}
          </p>
        )}
        {error && (
          <p className="err-msg" role="alert">
            {error}
          </p>
        )}
      </section>

      <main className="feed-grid" aria-label="Verified evidence feed">
        {posts.map((post) => (
          <EvidencePostCard key={post._id} post={post} />
        ))}
      </main>
    </div>
  );
}
