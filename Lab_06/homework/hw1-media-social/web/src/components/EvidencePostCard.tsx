import { useState } from 'react';
import type { Post } from '../types/post';

interface EvidencePostCardProps {
  post: Post;
}

export function EvidencePostCard({ post }: EvidencePostCardProps) {
  const [verified, setVerified] = useState(false);
  const [liked, setLiked] = useState(false);

  return (
    <article className="evidence-card">
      <header className="card-header">
        <div>
          <h3>@{post.username}</h3>
          <span className="uid-label">UID: {post.authorUid}</span>
        </div>
        <time dateTime={post.createdAt}>
          {new Date(post.createdAt).toLocaleString()}
        </time>
      </header>

      <img
        src={post.mediaUrl}
        alt={post.caption}
        loading="lazy"
        className="media-preview"
      />

      <p className="caption">{post.caption}</p>

      <footer className="card-actions">
        <button
          type="button"
          className={verified ? 'btn-ok' : 'btn-secondary'}
          aria-pressed={verified}
          aria-label={`Verify evidence by ${post.username}`}
          onClick={() => setVerified((v) => !v)}
        >
          {verified
            ? `Evidence Verified (${post.verifiedCount + 1})`
            : `Verify Evidence (${post.verifiedCount})`}
        </button>

        <button
          type="button"
          className={liked ? 'btn-primary' : 'btn-secondary'}
          aria-pressed={liked}
          aria-label={`Endorse dossier by ${post.username}`}
          onClick={() => setLiked((l) => !l)}
        >
          {liked ? 'Endorsed ✓' : 'Endorse'}
        </button>
      </footer>
    </article>
  );
}
