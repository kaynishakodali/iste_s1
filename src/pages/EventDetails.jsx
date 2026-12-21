import { Link, useParams } from 'react-router-dom';
import { Calendar, Clock, MapPin, User, Users } from 'lucide-react';
import { getEventById, getEventRegistrationCount } from '../services/storage';

function EventDetails() {
  const { id } = useParams();
  const event = getEventById(id);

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
  const remainingSeats = Math.max(0, event.capacity - registrationCount);
  const isFull = remainingSeats === 0;

  return (
    <div className="page-container">
      <Link to="/events" className="back-link">
        &larr; Back to Events
      </Link>

      <div className="details-box">
        <span className="event-category">{event.category}</span>
        <h1>{event.title}</h1>
        <p className="details-description">{event.description}</p>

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
            <Users size={16} /> <strong>Capacity:</strong> {event.capacity} seats
          </p>
          <p>
            <strong>Registration Info:</strong> {registrationCount} registered /{' '}
            {remainingSeats} seats remaining
          </p>
        </div>

        <div className="details-actions">
          {isFull ? (
            <button type="button" className="btn-primary" disabled>Event Full</button>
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
