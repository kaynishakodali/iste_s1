import { useState } from 'react';
import { Bookmark } from 'lucide-react';
import {
  addBookmark,
  removeBookmark,
} from '../services/storage';
import useBookmarks from '../hooks/useBookmarks';
import styles from './BookmarkButton.module.css';

function BookmarkButton({ event, className = '' }) {
  const bookmarkIds = useBookmarks();
  const isBookmarked = bookmarkIds.includes(event.id);
  const [error, setError] = useState('');
  const controlClassName = [styles.control, className].filter(Boolean).join(' ');
  const label = isBookmarked
    ? `Remove bookmark for ${event.title}`
    : `Bookmark ${event.title}`;

  function handleClick() {
    const result = isBookmarked
      ? removeBookmark(event.id)
      : addBookmark(event.id);
    setError(result.success ? '' : result.message);
  }

  return (
    <div className={controlClassName}>
      <button
        type="button"
        className={`${styles.button} ${isBookmarked ? styles.bookmarked : ''}`}
        aria-label={label}
        aria-pressed={isBookmarked}
        title={label}
        onClick={handleClick}
      >
        <Bookmark size={18} fill={isBookmarked ? 'currentColor' : 'none'} />
      </button>
      {error && <span className={styles.error} role="alert">{error}</span>}
    </div>
  );
}

export default BookmarkButton;
