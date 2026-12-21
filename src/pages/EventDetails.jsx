import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CalendarDays,
  Clock3,
  MapPin,
  UserRound,
  UsersRound,
} from 'lucide-react';
import BookmarkButton from '../components/BookmarkButton';
import EventCountdown from '../components/EventCountdown';
import EventImage from '../components/EventImage';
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
    <div className="page-container event-details-page">
      <Link to="/events" className="back-link">
        &larr; Back to Events
      </Link>

      <section className="event-detail-hero">
        <EventImage
          key={event.id}
          event={event}
          alt={`Event photography for ${event.title}`}
          className="event-detail-image"
          loading="eager"
        />
        <div className="event-detail-shade" aria-hidden="true" />
        <div className="event-detail-title">
          <span className="event-category-badge">{event.category}</span>
          <p className="eyebrow">CAMPUS EVENT</p>
          <h1>{event.title}</h1>
          <p className="event-detail-date">
            <CalendarDays size={17} aria-hidden="true" /> {event.date}
            <span aria-hidden="true">·</span>
            <Clock3 size={17} aria-hidden="true" /> {event.time}
          </p>
        </div>
        <BookmarkButton event={event} className="event-detail-bookmark" />
      </section>

      <div className="event-detail-grid">
        <section className="event-about-card">
          <p className="eyebrow">THE EXPERIENCE</p>
          <h2>About this event</h2>
          <p className="details-description">{event.description}</p>

          <div className="event-facts-grid">
            <div className="event-fact">
              <span className="event-fact-icon"><CalendarDays size={19} aria-hidden="true" /></span>
              <span className="event-fact-label">Date</span>
              <strong>{event.date}</strong>
            </div>
            <div className="event-fact">
              <span className="event-fact-icon"><Clock3 size={19} aria-hidden="true" /></span>
              <span className="event-fact-label">Time</span>
              <strong>{event.time}</strong>
            </div>
            <div className="event-fact">
              <span className="event-fact-icon"><MapPin size={19} aria-hidden="true" /></span>
              <span className="event-fact-label">Venue</span>
              <strong>{event.venue}</strong>
            </div>
            <div className="event-fact">
              <span className="event-fact-icon"><UserRound size={19} aria-hidden="true" /></span>
              <span className="event-fact-label">Hosted by</span>
              <strong>{event.organizer}</strong>
            </div>
          </div>
        </section>

        <aside className="event-registration-card">
          <p className="eyebrow">YOUR NEXT CAMPUS MOMENT</p>
          <h2>Save your seat.</h2>
          <EventCountdown event={event} onStatusChange={setCountdownStatus} />
          <div className="registration-seat-stats">
            <div><span>Capacity</span><strong>{formatCount(event.capacity)}</strong></div>
            <div><span>Registered</span><strong>{formatCount(registrationCount)}</strong></div>
            <div><span>Seats left</span><strong>{formatCount(remainingSeats)}</strong></div>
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
          <p className="registration-limit-note">
            Book up to 8 seats per person. Capacity is limited to {formatCount(event.capacity)}.
          </p>
        </aside>
      </div>
    </div>
  );
}

export default EventDetails;
