export default function RatingStars({ value = 0, size = 'text-base', count, interactive, onRate }) {
  const full = Math.round(value);
  return (
    <span className={`inline-flex items-center gap-0.5 ${size}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          disabled={!interactive}
          onClick={() => interactive && onRate?.(i)}
          className={`${interactive ? 'cursor-pointer hover:scale-110 transition' : 'cursor-default'} leading-none`}
          aria-label={`${i} yulduz`}
        >
          <span className={i <= full ? 'text-gold-500' : 'text-navy-300 dark:text-navy-700'}>★</span>
        </button>
      ))}
      {count != null && <span className="ml-1 text-xs text-navy-400">({count})</span>}
    </span>
  );
}
