import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Clock3, MapPin } from 'lucide-react';
import BookmarkButton from './BookmarkButton';
import EventImage from './EventImage';
import EventCountdown from './EventCountdown';
import {
  formatCount,
  getRemainingSeats,
  isValidEventCapacity,
} from '../services/capacity';
import { getEventRegistrationCount } from '../services/storage';

function EventCard({ event }) {
  const registeredCount = getEventRegistrationCount(event.id);
  const remainingSeats = getRemainingSeats(event.capacity, registeredCount);
  const validCapacity = isValidEventCapacity(event.capacity);
  const shortDescription =
    event.description.length > 100
      ? `${event.description.slice(0, 100)}...`
      : event.description;

  return (
    <article className="event-card">
      <div className="event-card-media">
        <EventImage
          key={event.id}
          event={event}
          alt={`Campus event photography for ${event.title}`}
          className="event-card-image"
        />
        <div className="event-card-image-shade" aria-hidden="true" />
        <span className="event-category-badge">{event.category}</span>
        <BookmarkButton event={event} className="event-card-bookmark" />
        <span className="event-date-badge">
          <CalendarDays size={14} aria-hidden="true" />
          {event.date}
        </span>
      </div>

      <div className="event-card-body">
        <h3>{event.title}</h3>
        <p className="event-description">{shortDescription}</p>

        <div className="event-meta">
          <p>
            <Clock3 size={15} aria-hidden="true" />
            <span>{event.time}</span>
          </p>
          <p>
            <MapPin size={15} aria-hidden="true" />
            <span>{event.venue}</span>
          </p>
        </div>

        <div className="event-card-status">
          <p className="seat-status">
            {!validCapacity
              ? 'Capacity needs correction'
              : `${formatCount(event.capacity)} seats capacity · ${
                  remainingSeats === 0
                    ? 'Event is fully booked'
                    : `${formatCount(remainingSeats)} seats remaining`
                }`}
          </p>
        </div>
        <EventCountdown event={event} />

        <div className="event-card-actions">
          <Link to={`/events/${event.id}`} className="btn-link event-card-link">
            <span>View Details</span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default EventCard;
