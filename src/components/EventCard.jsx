import { Link } from 'react-router-dom';
import { Calendar, MapPin, User } from 'lucide-react';
import BookmarkButton from './BookmarkButton';
import bookmarkStyles from './BookmarkButton.module.css';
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
    <div className="event-card">
      {/* Placeholder banner instead of real event image */}
      <div className={`event-image-placeholder ${bookmarkStyles.cardImage}`}>
        <span>Event Image Placeholder</span>
        <BookmarkButton event={event} className={bookmarkStyles.cardControl} />
      </div>

      <div className="event-card-body">
        <span className="event-category">{event.category}</span>
        <h3>{event.title}</h3>
        <p className="event-description">{shortDescription}</p>

        <div className="event-meta">
          <p>
            <Calendar size={14} /> <strong>Date:</strong> {event.date}
          </p>
          <p>
            <MapPin size={14} /> <strong>Venue:</strong> {event.venue}
          </p>
          <p>
            <User size={14} /> <strong>Organizer:</strong> {event.organizer}
          </p>
        </div>

        <EventCountdown event={event} />

        <div className="event-card-actions">
          <p className="seat-status">
            {!validCapacity
              ? 'Capacity needs correction'
              : `${formatCount(event.capacity)} seats capacity · ${
                  remainingSeats === 0
                    ? 'Event is fully booked'
                    : `${formatCount(remainingSeats)} seats remaining`
                }`}
          </p>
          <Link to={`/events/${event.id}`} className="btn-link">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}

export default EventCard;
