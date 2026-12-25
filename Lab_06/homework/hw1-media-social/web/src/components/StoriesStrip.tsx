import type { Story } from '../types/post';

interface StoriesStripProps {
  stories: Story[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function StoriesStrip({ stories, activeId, onSelect }: StoriesStripProps) {
  return (
    <section className="stories-section" aria-label="Incident Stories Carousel">
      <div className="stories-track">
        {stories.map((story) => {
          const isActive = story.id === activeId;
          return (
            <button
              key={story.id}
              type="button"
              className={`story-card ${isActive ? 'story-active' : ''}`}
              aria-pressed={isActive}
              onClick={() => onSelect(story.id)}
            >
              <span className="story-tag">{story.tag}</span>
              <strong>{story.player}</strong>
              <span className="story-summary">{story.summary}</span>
              <span className="story-time">{story.timestamp}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
