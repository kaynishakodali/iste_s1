import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import EventCard from '../components/EventCard';
import useBookmarks from '../hooks/useBookmarks';
import { getEvents } from '../services/storage';
import styles from './MyBookmarks.module.css';

function MyBookmarks() {
  const bookmarkIds = useBookmarks();
  const bookmarkedIdSet = new Set(bookmarkIds);
  const bookmarkedEvents = getEvents().filter((event) =>
    bookmarkedIdSet.has(event.id)
  );

  return (
    <div className="page-container">
      <h1>My Bookmarks</h1>
      <p>Events you have saved to revisit later.</p>

      {bookmarkedEvents.length === 0 ? (
        <div className="empty-state">
          <Bookmark size={36} className={styles.emptyIcon} aria-hidden="true" />
          <h2>No bookmarked events yet</h2>
          <p>You haven't bookmarked any events yet.</p>
          <Link to="/events" className="btn-primary">Browse Events</Link>
        </div>
      ) : (
        <div className="event-list">
          {bookmarkedEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBookmarks;
