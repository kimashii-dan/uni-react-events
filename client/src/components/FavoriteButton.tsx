import { useFavorites } from '../hooks/useFavorites';

interface FavoriteButtonProps {
  eventId: string;
  variant?: 'icon' | 'full';
  className?: string;
}

export default function FavoriteButton({ eventId, variant = 'icon', className = '' }: FavoriteButtonProps) {
  const { isFavorite, toggle } = useFavorites();
  const active = isFavorite(eventId);
  const label = active ? 'Remove from favorites' : 'Add to favorites';

  const heart = (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`size-6 ${active ? 'fill-destructive' : 'fill-none'} stroke-destructive`} strokeWidth={2}>
      <path strokeLinejoin="round" d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.5 4.5 7 4.5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.5 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" />
    </svg>
  );

  if (variant === 'full') {
    return (
      <button type="button" aria-pressed={active} onClick={() => void toggle(eventId)} className={`btn btn-outline ${className}`}>
        {heart}
        {active ? 'Saved to favorites' : 'Save to favorites'}
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      title={label}
      onClick={() => void toggle(eventId)}
      className={`rounded-full bg-card/80 p-2 shadow-sm backdrop-blur-sm transition hover:scale-110 ${className}`}
    >
      {heart}
    </button>
  );
}
