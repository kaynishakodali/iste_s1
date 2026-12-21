import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getRegistrations } from '../services/storage';
import { formatCount } from '../services/capacity';

function MyRegistrations() {
  const registrations = getRegistrations();
  const [selectedRegistration, setSelectedRegistration] = useState(null);

  return (
    <div className="page-container registrations-page">
      <h1>My Registrations</h1>
      <p>View your registered campus events and registration status.</p>

      {registrations.length === 0 ? (
        <div className="empty-state">
          <h3>No registrations yet</h3>
          <p>You have not registered for any events yet.</p>
          <Link to="/events" className="btn-primary">Browse Events</Link>
        </div>
      ) : (
        <div className="registrations-list">
          {registrations.map((reg) => (
            <div key={reg.id} className="registration-item">
              <div>
                <h3>{reg.eventTitle}</h3>
                <p>
                  <strong>Date:</strong> {reg.eventDate} | <strong>Venue:</strong> {reg.eventVenue}
                </p>
                <p>
                  <strong>Seats booked:</strong> {formatCount(reg.quantity ?? 1)} |{' '}
                  <strong>Status:</strong> {reg.status}
                </p>
              </div>
              <div className="registration-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() =>
                    setSelectedRegistration(
                      selectedRegistration?.id === reg.id ? null : reg
                    )
                  }
                >
                  {selectedRegistration?.id === reg.id ? 'Hide Details' : 'View Details'}
                </button>
                <Link to={`/events/${reg.eventId}`} className="btn-link">
                  Event Page
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedRegistration && (
        <div className="details-box" style={{ marginTop: '20px' }}>
          <h2>Registration Details</h2>
          <p>
            <strong>Registration ID:</strong> {selectedRegistration.id}
          </p>
          <p>
            <strong>Event:</strong> {selectedRegistration.eventTitle}
          </p>
          <p>
            <strong>Seats booked:</strong> {formatCount(selectedRegistration.quantity ?? 1)}
          </p>
          <p>
            <strong>Student Name:</strong> {selectedRegistration.studentName}
          </p>
          <p>
            <strong>Email:</strong> {selectedRegistration.email}
          </p>
          <p>
            <strong>Roll Number:</strong> {selectedRegistration.rollNumber}
          </p>
          <p>
            <strong>Department:</strong> {selectedRegistration.department}
          </p>
          <p>
            <strong>Year of Study:</strong> {selectedRegistration.yearOfStudy}
          </p>
          <p>
            <strong>Status:</strong> {selectedRegistration.status}
          </p>
          <p>
            <strong>Submitted On:</strong> {selectedRegistration.registeredAt}
          </p>
        </div>
      )}
    </div>
  );
}

export default MyRegistrations;
