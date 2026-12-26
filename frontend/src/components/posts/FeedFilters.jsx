import { useId } from 'react';
import { motion } from 'framer-motion';

export const DEFAULT_FEED_FILTERS = [
  { key: 'all', label: 'All Posts' },
  { key: 'most_liked', label: 'Most Liked' },
  { key: 'most_commented', label: 'Most Commented' },
  { key: 'recent', label: 'Recent' },
];

export default function FeedFilters({
  filters = DEFAULT_FEED_FILTERS,
  activeFilter,
  onChange,
  ariaLabel = 'Feed filters',
}) {
  const layoutGroupId = useId();

  return (
    <div className="filter-pills" role="tablist" aria-label={ariaLabel}>
      {filters.map((filter) => {
        const isActive = activeFilter === filter.key;
        return (
          <button
            key={filter.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            className="filter-pill"
            style={{
              position: 'relative',
              backgroundColor: isActive ? 'transparent' : 'var(--color-pill-bg)',
              color: isActive ? '#FFFFFF' : 'var(--color-text-primary)',
              fontWeight: isActive ? 600 : 500,
              overflow: 'hidden',
            }}
            onClick={() => onChange(filter.key)}
          >
            {isActive && (
              <motion.span
                layoutId={`active-pill-${layoutGroupId}`}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '9999px',
                  backgroundColor: 'var(--color-primary)',
                  zIndex: 0,
                }}
              />
            )}
            <span style={{ position: 'relative', zIndex: 1 }}>{filter.label}</span>
          </button>
        );
      })}
    </div>
  );
}
