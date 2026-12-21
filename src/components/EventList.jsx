import { Link } from 'react-router-dom';
import EventCard from './EventCard';

function EventList({ events, onResetFilters }) {
  if (!events || events.length === 0) {
    return (
      <div className="empty-state">
        <h3>No events found</h3>
        <p>Try another search term or category.</p>
        {onResetFilters ? (
          <button type="button" className="btn-secondary" onClick={onResetFilters}>
            Clear search and filters
          </button>
        ) : (
          <Link to="/events" className="btn-secondary">Browse all events</Link>
        )}
      </div>
    );
  }

  return (
    <div className="event-list">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}

export default EventList;
