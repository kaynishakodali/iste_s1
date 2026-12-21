import EventCard from './EventCard';

import { Link } from 'react-router-dom';

function EventList({ events }) {
  if (!events || events.length === 0) {
    return (
      <div className="empty-state">
        <h3>No events found</h3>
        <p>Try another search term or category.</p>
        <Link to="/events" className="btn-secondary">Browse all events</Link>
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
