import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import RegistrationForm from '../components/RegistrationForm';
import EventCountdown from '../components/EventCountdown';
import { getEventCountdown } from '../services/countdown';
import {
  getEventById,
  getEventRegistrationCount,
  getEvents,
} from '../services/storage';
import {
  getRemainingSeats,
  formatCount,
  isValidEventCapacity,
  MAX_EVENT_CAPACITY,
} from '../services/capacity';

function Register() {
  const { id } = useParams();
  const events = getEvents();
  const event = id ? getEventById(id) : null;
  const [countdownStatus, setCountdownStatus] = useState(
    () => getEventCountdown(event).status
  );
  const validCapacity = event ? isValidEventCapacity(event.capacity) : false;
  const eventEnded = countdownStatus === 'ended';
  const registeredSeats = event ? getEventRegistrationCount(event.id) : 0;
  const remainingSeats = event
    ? getRemainingSeats(event.capacity, registeredSeats)
    : 0;
  const isFull = event
    ? eventEnded || !validCapacity || remainingSeats === 0
    : false;
  const availableEvents = events.filter(
    (item) =>
      getEventCountdown(item).status === 'upcoming' &&
      isValidEventCapacity(item.capacity) &&
      getEventRegistrationCount(item.id) < Number(item.capacity)
  );

  if (!event) {
    return (
      <div className="page-container registration-page">
        <h1>Event Registration</h1>
        {id ? (
          <>
            <p>Selected event was not found.</p>
            <Link to="/events" className="btn-primary">Browse Events</Link>
          </>
        ) : (
          <>
            <p>Select an event to register:</p>
            {events.length === 0 ? (
              <Link to="/events" className="btn-primary">Browse Events</Link>
            ) : (
              <div className="event-picker">
                {availableEvents.length === 0 ? (
                  <p>No events are currently available for registration. <Link to="/events">Browse event details</Link></p>
                ) : (
                  availableEvents.map((item) => (
                    <Link key={item.id} to={`/register/${item.id}`} className="btn-secondary">
                      {item.title} — {formatCount(item.capacity)} seats
                    </Link>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="page-container registration-page">
      <Link to={`/events/${event.id}`} className="back-link">
        &larr; Back to Event Details
      </Link>

      <h1>Event Registration</h1>
      <div className="summary-box">
        <h2>{event.title}</h2>
        <p>
          <strong>Date:</strong> {event.date} | <strong>Time:</strong> {event.time}
        </p>
        <p>
          <strong>Venue:</strong> {event.venue} | <strong>Organizer:</strong> {event.organizer}
        </p>
        <p>
          <strong>Capacity:</strong> {formatCount(event.capacity)} seats |{' '}
          <strong>Registered:</strong> {formatCount(registeredSeats)} |{' '}
          <strong>Remaining:</strong> {formatCount(remainingSeats)} seats
        </p>
      </div>
      <EventCountdown event={event} onStatusChange={setCountdownStatus} />

      {eventEnded ? (
        <div className="empty-state" role="status">
          <h2>Registration Closed</h2>
          <p>This event has ended.</p>
          <Link to="/events" className="btn-primary">Browse other events</Link>
        </div>
      ) : isFull ? (
        <div className="empty-state" role="status">
          <h2>{validCapacity ? 'Event is fully booked' : 'Registration unavailable'}</h2>
          <p>
            {validCapacity
              ? 'Registration is closed because this event has reached its capacity.'
              : `This event has an invalid capacity. An organizer must set it between 1 and ${formatCount(MAX_EVENT_CAPACITY)} seats before registration can open.`}
          </p>
          <Link to="/events" className="btn-primary">Browse other events</Link>
        </div>
      ) : (
        <RegistrationForm event={event} />
      )}
    </div>
  );
}

export default Register;
