import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Code2,
  Drama,
  Palette,
  Rocket,
  Search,
  Trophy,
  UsersRound,
} from 'lucide-react';
import EventCountdown from '../components/EventCountdown';
import EventImage from '../components/EventImage';
import EventList from '../components/EventList';
import { EVENT_CATEGORIES } from '../data/events';
import { getEventCountdown, getEventStartTimestamp } from '../services/countdown';
import { getEvents } from '../services/storage';
import { formatCount } from '../services/capacity';

const categoryIcons = {
  Technical: Code2,
  Workshop: UsersRound,
  Hackathon: Code2,
  Cultural: Drama,
  Sports: Trophy,
  Entrepreneurship: Rocket,
};

function Home() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const allEvents = getEvents();
  const upcomingEvents = allEvents
    .filter((event) => getEventCountdown(event).status === 'upcoming')
    .sort(
      (first, second) =>
        getEventStartTimestamp(first) - getEventStartTimestamp(second)
    );
  const featuredEvent = upcomingEvents[0] || allEvents[0];
  const moreUpcomingEvents = upcomingEvents
    .filter((event) => event.id !== featuredEvent?.id)
    .slice(0, 3);

  function handleSearch(event) {
    event.preventDefault();
    const query = searchTerm.trim();
    navigate(query ? `/events?q=${encodeURIComponent(query)}` : '/events');
  }

  return (
    <div className="page-container home-page">
      <section className="home-hero">
        <div className="home-hero-copy">
          <p className="eyebrow"><span className="eyebrow-mark" /> YOUR CAMPUS, IN MOTION</p>
          <h1>Make room for <span>what moves you.</span></h1>
          <p className="hero-description">
            Find the talks, late-night build sessions, live shows and campus
            moments you will still be talking about next semester.
          </p>

          <form className="home-search" onSubmit={handleSearch} role="search">
            <Search size={19} aria-hidden="true" />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Try “music”, “workshop” or a club"
              aria-label="Search campus events"
            />
            <button type="submit" aria-label="Search events">
              <ArrowRight size={19} aria-hidden="true" />
            </button>
          </form>

          <div className="hero-actions">
            <Link to="/events" className="btn-primary">
              Explore all events <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link to="/organizer" className="hero-organizer-link">
              For event organizers <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="hero-social-proof">
            <div className="avatar-stack" aria-hidden="true">
              <span>🎤</span><span>💻</span><span>🎨</span><span>🏆</span>
            </div>
            <p><strong>{formatCount(allEvents.length)} events</strong> worth showing up for</p>
          </div>
        </div>

        {featuredEvent ? (
          <article className="home-feature-card">
            <EventImage
              key={featuredEvent.id}
              event={featuredEvent}
              alt={`Featured campus event: ${featuredEvent.title}`}
              className="home-feature-image"
              loading="eager"
            />
            <div className="home-feature-shade" aria-hidden="true" />
            <div className="home-feature-topline">
              <span className="feature-live-dot" />
              {upcomingEvents.length > 0 ? 'UP NEXT ON CAMPUS' : 'CAMPUS SPOTLIGHT'}
            </div>
            <div className="home-feature-content">
              <span className="event-category-badge">{featuredEvent.category}</span>
              <h2>{featuredEvent.title}</h2>
              <p>{featuredEvent.date} <span aria-hidden="true">·</span> {featuredEvent.venue}</p>
              <EventCountdown event={featuredEvent} />
              <Link to={`/events/${featuredEvent.id}`} className="feature-link">
                Get the details <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
            <span className="home-feature-index">01 <span>/ {String(upcomingEvents.length || allEvents.length).padStart(2, '0')}</span></span>
          </article>
        ) : (
          <div className="home-feature-empty">
            <span className="eyebrow">THE CAMPUS CALENDAR</span>
            <h2>Your next great story starts here.</h2>
            <p>Events will show up here as soon as organizers publish them.</p>
          </div>
        )}
      </section>

      <div className="home-stats" aria-label="Campus event totals">
        <div><strong>{formatCount(upcomingEvents.length)}</strong><span>coming up</span></div>
        <div><strong>{formatCount(EVENT_CATEGORIES.length)}</strong><span>ways to get involved</span></div>
        <div><strong>One</strong><span>place to find your people</span></div>
      </div>

      <section className="section-block home-categories">
        <div className="section-heading">
          <div>
            <p className="eyebrow">FIND YOUR THING</p>
            <h2>There is a seat for you.</h2>
          </div>
          <Link to="/events" className="text-link">Browse every event <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className="category-grid">
          {EVENT_CATEGORIES.map((category, index) => {
            const CategoryIcon = categoryIcons[category] || Palette;
            return (
              <Link
                key={category}
                to={`/events?category=${encodeURIComponent(category)}`}
                className={`category-tile category-tone-${index % 4}`}
              >
                <span className="category-icon"><CategoryIcon size={20} aria-hidden="true" /></span>
                <span>{category}</span>
                <ArrowRight size={15} className="category-arrow" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section-block home-upcoming">
        <div className="section-heading">
          <div>
            <p className="eyebrow">SAVE THE DATE</p>
            <h2>Coming up on campus</h2>
            <p className="section-subtitle">Good ideas, good people, and a reason to leave your room.</p>
          </div>
          <Link to="/events" className="text-link">View the calendar <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        {moreUpcomingEvents.length > 0 ? (
          <EventList events={moreUpcomingEvents} />
        ) : (
          <div className="upcoming-empty">
            <p>
              {upcomingEvents.length > 0
                ? 'More events are on the way. Explore the full calendar to see what else is happening.'
                : 'No upcoming events are listed right now. Check back soon or browse the full campus calendar.'}
            </p>
            <Link to="/events" className="btn-secondary">Explore the calendar</Link>
          </div>
        )}
      </section>
    </div>
  );
}

export default Home;
