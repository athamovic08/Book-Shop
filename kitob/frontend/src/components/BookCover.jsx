import { useState } from 'react';
import { coverFor } from '../lib/helpers';

// Renders a book image if present, otherwise a nice gradient "spine" placeholder.
// Falls back to the placeholder if the image fails to load.
export default function BookCover({ book, className = '', showTitle = true }) {
  const [c1, c2] = coverFor(book.title);
  const [failed, setFailed] = useState(false);

  if (book.image && !failed) {
    return (
      <img
        src={book.image}
        alt={book.title}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`object-cover w-full h-full ${className}`}
      />
    );
  }
  return (
    <div
      className={`book-cover-gradient flex flex-col items-center justify-center text-center p-4 ${className}`}
      style={{ '--c1': c1, '--c2': c2 }}
    >
      <span className="text-3xl mb-1 opacity-90">📖</span>
      {showTitle && (
        <span className="text-white font-display font-extrabold leading-tight drop-shadow line-clamp-4">
          {book.title}
        </span>
      )}
    </div>
  );
}
