import { useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { GALLERY_CATEGORIES, GALLERY_ITEMS } from './galleryData.js';

export default function PhotoGalleryLayout() {
  // 1. URL query string synchronization (Slide 30)
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';
  // 2. Modal state derived directly from URL
  const selectedPhotoId = searchParams.get('photoId');

  // 3. HTML5 <dialog> ref binding
  const dialogRef = useRef(null);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const selectedIndex = useMemo(
    () => filteredItems.findIndex((item) => item.id === selectedPhotoId),
    [filteredItems, selectedPhotoId]
  );

  const selectedPhoto = useMemo(
    () => GALLERY_ITEMS.find((item) => item.id === selectedPhotoId) || null,
    [selectedPhotoId]
  );

  // 4. Focus trap & open trigger (WCAG 2.2 AA Focus Management)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedPhoto && !dialog.open) {
      dialog.showModal();
    } else if (!selectedPhoto && dialog.open) {
      dialog.close();
    }
  }, [selectedPhoto]);

  const updateCategory = (categoryId) => {
    const next = new URLSearchParams(searchParams);
    if (categoryId === 'all') {
      next.delete('category');
    } else {
      next.set('category', categoryId);
    }
    next.delete('photoId');
    setSearchParams(next);
  };

  const openPhoto = (photoId) => {
    const next = new URLSearchParams(searchParams);
    next.set('photoId', photoId);
    setSearchParams(next);
  };

  // 5. Close handler syncing back to URL
  const closeLightbox = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('photoId');
    setSearchParams(next);
  };

  const stepPhoto = (delta) => {
    if (filteredItems.length === 0) return;
    const baseIndex = selectedIndex === -1 ? 0 : selectedIndex;
    const nextIndex = (baseIndex + delta + filteredItems.length) % filteredItems.length;
    openPhoto(filteredItems[nextIndex].id);
  };

  return (
    <section className="module-section" aria-labelledby="hw1-heading">
      <div className="module-header">
        <div>
          <span className="eyebrow">HOMEWORK 1 · REACT ROUTER V7 + HTML5 &lt;DIALOG&gt;</span>
          <h2 id="hw1-heading">Production Multi-Route Photo &amp; Evidence Gallery</h2>
          <p className="module-desc">
            Deep-linked category filters and modal lightbox state synchronized via{' '}
            <code>useSearchParams()</code>. Opening any exhibit invokes native HTML5{' '}
            <code>dialog.showModal()</code> for WCAG 2.2 AA focus trapping and Escape dismissal.
          </p>
        </div>
        <div className="url-pill" aria-live="polite">
          <span className="url-pill-label">Active Query</span>
          <code>
            /gallery{searchParams.toString() ? `?${searchParams.toString()}` : ''}
          </code>
        </div>
      </div>

      <div className="filter-bar" role="toolbar" aria-label="Filter evidence by category">
        {GALLERY_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              className={isActive ? 'filter-btn active' : 'filter-btn'}
              aria-pressed={isActive}
              onClick={() => updateCategory(cat.id)}
            >
              {cat.label}
            </button>
          );
        })}
        <span className="filter-count" aria-live="polite">
          Showing {filteredItems.length} of {GALLERY_ITEMS.length} exhibits
        </span>
      </div>

      <div className="gallery-grid">
        {filteredItems.map((item) => (
          <article key={item.id} className="gallery-card">
            <button
              type="button"
              className="gallery-thumb-btn"
              onClick={() => openPhoto(item.id)}
              aria-label={`Inspect ${item.title} (${item.code}) in lightbox`}
            >
              <img
                src={item.src}
                alt={`${item.title} — ${item.summary}`}
                width="640"
                height="400"
                loading="lazy"
                decoding="async"
                className="gallery-img"
              />
            </button>
            <div className="gallery-card-body">
              <div className="gallery-meta-row">
                <span className="tag">{item.code}</span>
                <span className="muted">{item.category}</span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
            </div>
          </article>
        ))}
      </div>

      {/* Native HTML5 <dialog> modal lightbox (Slide 30) */}
      <dialog
        ref={dialogRef}
        className="evidence-dialog"
        aria-labelledby="lightbox-title"
        onClose={closeLightbox}
      >
        {selectedPhoto && (
          <div className="dialog-content">
            <header className="dialog-header">
              <div>
                <span className="tag">{selectedPhoto.code}</span>
                <h3 id="lightbox-title">{selectedPhoto.title}</h3>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close evidence lightbox"
                onClick={() => dialogRef.current?.close()}
              >
                ✕
              </button>
            </header>

            <img
              src={selectedPhoto.src}
              alt={`${selectedPhoto.title} full-size exhibit`}
              width="640"
              height="400"
              className="dialog-img"
            />

            <dl className="semantic-dl dialog-dl">
              <div>
                <dt>Category</dt>
                <dd>{selectedPhoto.category}</dd>
              </div>
              <div>
                <dt>Captured At</dt>
                <dd>{selectedPhoto.capturedAt}</dd>
              </div>
              <div>
                <dt>Source</dt>
                <dd>{selectedPhoto.photographer}</dd>
              </div>
              <div>
                <dt>Asset Spec</dt>
                <dd>{selectedPhoto.dimensions}</dd>
              </div>
              <div className="dl-full">
                <dt>Audit Notes</dt>
                <dd>{selectedPhoto.summary}</dd>
              </div>
            </dl>

            <footer className="dialog-footer">
              <div className="dialog-nav">
                <button
                  type="button"
                  className="btn-secondary"
                  aria-label="Previous exhibit"
                  onClick={() => stepPhoto(-1)}
                >
                  ← Previous
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  aria-label="Next exhibit"
                  onClick={() => stepPhoto(1)}
                >
                  Next →
                </button>
              </div>
              <button
                type="button"
                className="btn-primary"
                onClick={() => dialogRef.current?.close()}
              >
                Close (Esc)
              </button>
            </footer>
          </div>
        )}
      </dialog>
    </section>
  );
}
