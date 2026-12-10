import { useEffect, useRef, useState } from 'react';
import { Play, Pause, ThumbsUp, Volume2, VolumeX } from 'lucide-react';
import { RecoilTelemetryHud } from './RecoilTelemetryHud.jsx';

/**
 * HW1 60fps Vertical Reel Card (Slide 24 contract).
 * Uses IntersectionObserver({ threshold: 0.75 }) with guarded video.play().catch()
 * and explicit observer.disconnect() on unmount.
 */
export function ReelCard({ reel, zone, endorsed, busy, onEndorse }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const video = videoRef.current;
        if (!video) return;
        if (entry.isIntersecting) {
          video
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => {
              setMuted(true);
              setIsPlaying(false);
            });
        } else {
          video.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.75 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  return (
    <article
      ref={containerRef}
      className="reel-slide"
      style={{ backgroundColor: reel.posterColor || '#0f172a' }}
      aria-label={`${reel.player} handcam reel: ${reel.title}`}
    >
      <video
        ref={videoRef}
        className="reel-video"
        src={reel.videoUrl}
        muted={muted}
        loop
        playsInline
        preload="metadata"
      />
      <div className="reel-scrim" />

      <div className="reel-overlay">
        <div className="reel-header">
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <span className="badge badge-info">{reel.player}</span>
            <span className="badge badge-info">{reel.stage}</span>
          </div>
          <span className="badge badge-info">Ban: Sept 23, 2026</span>
        </div>

        <div className="reel-footer">
          <div className="reel-meta">
            <h2>{reel.title}</h2>
            <RecoilTelemetryHud telemetry={reel.telemetry} zone={zone} />
          </div>

          <div className="reel-actions">
            <button
              type="button"
              className="btn"
              aria-pressed={isPlaying}
              aria-label="Toggle reel playback"
              onClick={togglePlay}
            >
              {isPlaying ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              className="btn"
              aria-pressed={!muted}
              aria-label={muted ? 'Unmute reel' : 'Mute reel'}
              onClick={() => setMuted((m) => !m)}
            >
              {muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
            </button>

            <button
              type="button"
              className="btn btn-primary"
              aria-pressed={Boolean(endorsed)}
              disabled={busy || Boolean(endorsed)}
              onClick={() => onEndorse(reel._id)}
            >
              <ThumbsUp size={18} aria-hidden="true" />
              <span>{endorsed ? 'Endorsed' : 'Endorse'} ({reel.endorsements})</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
