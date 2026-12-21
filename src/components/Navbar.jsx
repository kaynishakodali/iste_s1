import { NavLink } from 'react-router-dom';
import { Calendar } from 'lucide-react';

function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" end className="navbar-brand">
          <Calendar size={20} />
          <span>Campus Event Management System</span>
        </NavLink>

        <nav className="navbar-links">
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
