import { useState } from 'react';
import { EVENT_CATEGORIES } from '../data/events';
import {
  getEventRegistrationCount,
  getEvents,
  getRegistrations,
  saveEvent,
} from '../services/storage';

function OrganizerDashboard() {
  const [events, setEvents] = useState(() => getEvents());
  const [registrations, setRegistrations] = useState(() => getRegistrations());

  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    category: EVENT_CATEGORIES[0],
    date: '',
    time: '',
    venue: '',
    organizer: '',
    capacity: '',
  });

  const [errors, setErrors] = useState({});
  const [formNotice, setFormNotice] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewEvent((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateEvent = (e) => {
    e.preventDefault();
    const nextErrors = {};
    ['title', 'description', 'date', 'time', 'venue', 'organizer'].forEach((field) => {
      if (!newEvent[field].trim()) nextErrors[field] = 'This field is required.';
    });
    if (!newEvent.date) {
      nextErrors.date = 'Event date is required.';
    } else {
      const parsedDate = new Date(`${newEvent.date}T00:00:00Z`);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(newEvent.date) ||
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== newEvent.date
      ) {
        nextErrors.date = 'Enter a valid date.';
      }
    }
    const capacity = Number(newEvent.capacity);
    if (!newEvent.capacity || !Number.isInteger(capacity) || capacity <= 0) {
      nextErrors.capacity = 'Capacity must be a positive whole number.';
    }

    setErrors(nextErrors);
    setFormNotice('');
    setFormSuccess(false);
    if (Object.keys(nextErrors).length > 0) return;

    const result = saveEvent({
      title: newEvent.title.trim(),
      description: newEvent.description.trim(),
      category: newEvent.category,
      date: newEvent.date,
      time: newEvent.time.trim(),
      venue: newEvent.venue.trim(),
      organizer: newEvent.organizer.trim(),
      capacity,
    });
    if (!result.success) {
      setFormNotice(result.message);
      return;
    }

    setEvents(result.events);
    setRegistrations(getRegistrations());
    setFormSuccess(true);
    setFormNotice(result.message);
    setNewEvent({
      title: '',
      description: '',
      category: EVENT_CATEGORIES[0],
      date: '',
      time: '',
      venue: '',
      organizer: '',
      capacity: '',
    });
  };

  return (
    <div className="page-container">
      <h1>Organizer Dashboard</h1>
      <p>Overview of campus events and basic event creation layout.</p>

      {/* Summary Statistics */}
      <div className="stats-grid">
        <div className="stat-box">
          <h3>Total Events</h3>
          <p className="stat-number">{events.length}</p>
        </div>
        <div className="stat-box">
          <h3>Total Registrations</h3>
          <p className="stat-number">{registrations.length}</p>
        </div>
      </div>

      {/* Event Registration Counts Table */}
      <section className="section-block">
        <h2>Event Registration Summary</h2>
        <div className="table-wrapper">
        <table className="basic-table">
          <thead>
            <tr>
              <th>Event Title</th>
              <th>Category</th>
              <th>Date</th>
              <th>Registrations</th>
              <th>Capacity</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.id}>
                <td>{event.title}</td>
                <td>{event.category}</td>
                <td>{event.date}</td>
                <td>{getEventRegistrationCount(event.id)}</td>
                <td>{event.capacity}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </section>

      {/* Basic Event Creation Form Layout */}
      <section className="section-block">
        <h2>Create New Event</h2>
        <form className="basic-form" onSubmit={handleCreateEvent} noValidate>
          <div className="form-group">
            <label htmlFor="title">Event Title</label>
            <input
              id="title"
              type="text"
              name="title"
              value={newEvent.title}
              onChange={handleChange}
              placeholder="Enter event title"
            />
            {errors.title && <span className="field-error">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              rows="3"
              value={newEvent.description}
              onChange={handleChange}
              placeholder="Enter event description"
            />
            {errors.description && <span className="field-error">{errors.description}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={newEvent.category}
              onChange={handleChange}
            >
              {EVENT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              name="date"
              value={newEvent.date}
              onChange={handleChange}
            />
            {errors.date && <span className="field-error">{errors.date}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="time">Time</label>
            <input
              id="time"
              type="text"
              name="time"
              value={newEvent.time}
              onChange={handleChange}
              placeholder="e.g., 10:00 AM - 01:00 PM"
            />
            {errors.time && <span className="field-error">{errors.time}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="venue">Venue</label>
            <input
              id="venue"
              type="text"
              name="venue"
              value={newEvent.venue}
              onChange={handleChange}
              placeholder="Enter event venue"
            />
            {errors.venue && <span className="field-error">{errors.venue}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="organizer">Organizer</label>
            <input
              id="organizer"
              type="text"
              name="organizer"
              value={newEvent.organizer}
              onChange={handleChange}
              placeholder="Club or department name"
            />
            {errors.organizer && <span className="field-error">{errors.organizer}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="capacity">Capacity</label>
            <input
              id="capacity"
              type="number"
              name="capacity"
              value={newEvent.capacity}
              onChange={handleChange}
              placeholder="e.g., 100"
            />
            {errors.capacity && <span className="field-error">{errors.capacity}</span>}
          </div>

          <button type="submit" className="btn-primary">
            Create Event
          </button>

          {formNotice && (
            <p className={formSuccess ? 'success-notice' : 'error-notice'} role="status">
              {formNotice}
            </p>
          )}
        </form>
      </section>
    </div>
  );
}

export default OrganizerDashboard;
