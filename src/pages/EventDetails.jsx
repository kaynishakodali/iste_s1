import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, Clock, MapPin, User, Users } from 'lucide-react';
import BookmarkButton from '../components/BookmarkButton';
import EventCountdown from '../components/EventCountdown';
import { getEventCountdown } from '../services/countdown';
import {
  formatCount,
  getRemainingSeats,
  isValidEventCapacity,
} from '../services/capacity';
import { getEventById, getEventRegistrationCount } from '../services/storage';

function EventDetails() {
  const { id } = useParams();
  const event = getEventById(id);
  const [countdownStatus, setCountdownStatus] = useState(
    () => getEventCountdown(event).status
  );

  if (!event) {
    return (
      <div className="page-container empty-state">
        <h1>Event not found</h1>
        <p>The event ID in the link does not exist.</p>
        <Link to="/events" className="btn-primary">Back to Browse Events</Link>
      </div>
    );
  }

  const registrationCount = getEventRegistrationCount(event.id);
  const validCapacity = isValidEventCapacity(event.capacity);
  const remainingSeats = getRemainingSeats(event.capacity, registrationCount);
  const eventEnded = countdownStatus === 'ended';
  const isFull = eventEnded || !validCapacity || remainingSeats === 0;

  return (
    <div className="page-container">
      <Link to="/events" className="back-link">
        &larr; Back to Events
      </Link>

      <div className="details-box">
        <span className="event-category">{event.category}</span>
        <h1>{event.title}</h1>
        <p className="details-description">{event.description}</p>
        <BookmarkButton event={event} />
        <EventCountdown event={event} onStatusChange={setCountdownStatus} />

        <div className="details-info">
          <p>
            <Calendar size={16} /> <strong>Date:</strong> {event.date}
          </p>
          <p>
            <Clock size={16} /> <strong>Time:</strong> {event.time}
          </p>
          <p>
            <MapPin size={16} /> <strong>Venue:</strong> {event.venue}
          </p>
          <p>
            <User size={16} /> <strong>Organizer:</strong> {event.organizer}
          </p>
          <p>
            <Users size={16} /> <strong>Capacity:</strong> {formatCount(event.capacity)} seats
          </p>
          <p>
            <strong>Registration Info:</strong> {formatCount(registrationCount)} registered /{' '}
            {formatCount(remainingSeats)} seats remaining
          </p>
        </div>

        <div className="details-actions">
          {eventEnded ? (
            <>
              <button type="button" className="btn-primary" disabled>
                Register for Event
              </button>
              <p role="status">Registration Closed - This event has ended.</p>
            </>
          ) : isFull ? (
            <button type="button" className="btn-primary" disabled>
              {!validCapacity ? 'Capacity needs correction' : 'Event is fully booked'}
            </button>
          ) : (
            <Link to={`/register/${event.id}`} className="btn-primary">
              Register for Event
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default EventDetails;
