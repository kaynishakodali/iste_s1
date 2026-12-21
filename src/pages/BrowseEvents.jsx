import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import EventList from '../components/EventList';
import { EVENT_CATEGORIES } from '../data/events';
import { getEvents } from '../services/storage';

function BrowseEvents() {
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(
    EVENT_CATEGORIES.includes(searchParams.get('category'))
      ? searchParams.get('category')
      : 'All'
  );

  const events = getEvents();

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const displayedEvents = events.filter((event) => {
    const matchesCategory =
      selectedCategory === 'All' || event.category === selectedCategory;
    const matchesSearch =
      !normalizedSearch ||
      [event.title, event.description, event.venue, event.organizer].some((value) =>
        String(value).toLowerCase().includes(normalizedSearch)
      );
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="page-container">
      <h1>Browse Events</h1>
      <p>Explore upcoming campus events across all departments and clubs.</p>

      <div className="filter-bar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search events..."
            aria-label="Search events"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>
          {EVENT_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <EventList
        events={displayedEvents}
        onResetFilters={() => {
          setSearchTerm('');
          setSelectedCategory('All');
        }}
      />
    </div>
  );
}

export default BrowseEvents;
