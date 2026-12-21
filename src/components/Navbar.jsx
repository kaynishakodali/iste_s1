import { NavLink } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';

function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" end className="navbar-brand">
          <span className="navbar-brand-mark">
            <CalendarDays size={21} aria-hidden="true" />
          </span>
          <span className="navbar-brand-copy">
            <strong>Campus Pulse</strong>
            <small>EVENTS · PEOPLE · IDEAS</small>
          </span>
        </NavLink>

        <nav className="navbar-links" aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/events">Browse Events</NavLink>
          <NavLink to="/my-bookmarks">My Bookmarks</NavLink>
          <NavLink to="/my-registrations">My Registrations</NavLink>
          <NavLink to="/organizer">Organizer Dashboard</NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
