# Campus Event Management System

## 1. Project Introduction

The **Campus Event Management System** is a React web application for browsing campus events, registering students, and managing events as an organizer. Events and registrations are persisted in the browser with `localStorage`; no backend service is required.

---

## 2. Problem Statement

College event information is currently scattered across WhatsApp groups, social media platforms, and physical notice boards. Because there is no single unified platform, students frequently miss technical symposiums, workshops, hackathons, cultural nights, sports tournaments, and entrepreneurship activities.

---

## 3. Project Objectives

- Centralize all upcoming campus events in one accessible web application.
- Allow students to browse, search, and filter events by category.
- Provide clear event details including schedule, venue, organizer, and seat availability.
- Enable students to register for events and view their registration records.
- Provide event organizers with an overview dashboard and a form to publish new events.
- Persist events and registrations locally in the browser using `localStorage` without requiring a backend server.

---

## 4. Target Users

- **Students:** Browse upcoming campus events, search/filter by interest, view event details, submit registrations, and track their registered events.
- **Event Organizers (Clubs & Departments):** View total events and registration counts, monitor event capacity, and create new campus events.

---

## 5. Technology Stack

- **React** (UI components and state management)
- **Vite** (Development server and production bundler)
- **JavaScript (ES6+)**
- **CSS** (Responsive design system in `src/theme.css`, with existing component and form styles in `src/index.css`)
- **React Router (`react-router-dom`)** (Client-side multi-page navigation)
- **LocalStorage** (Browser-based data persistence)
- **Lucide React (`lucide-react`)** (Lightweight UI icons)

No backend or event API is required. Event photography is loaded from the Unsplash image CDN, with category-image and local UI fallbacks if an image cannot be loaded.

---

## 6. Installation and Setup

### Prerequisites
- Node.js (v18 or higher recommended)
- npm (comes with Node.js)

### Setup Steps
1. Clone or open the repository directory:
   ```bash
   git clone https://github.com/kaynishakodali/iste_s1.git
   cd iste_s1
   ```
2. Install project dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open the local URL shown in the terminal (typically `http://localhost:5173`).

---

## 7. Commands to Run

| Command | Description |
| :--- | :--- |
| `npm install` | Install all required dependencies |
| `npm run dev` | Start the Vite development server with hot reload |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run the storage and registration service tests |

---

## 8. Folder Structure

```text
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── components/
    │   ├── EventCard.jsx          # Photo-led event card with availability and countdown
    │   ├── EventCountdown.jsx     # Live event start countdown
    │   ├── EventImage.jsx         # Accessible event image with category and UI fallbacks
    │   ├── EventList.jsx          # Renders grid of EventCard items
    │   ├── BookmarkButton.jsx     # Persistent event bookmark control
    │   ├── BookmarkButton.module.css # Bookmark control and card positioning styles
    │   ├── Navbar.jsx             # Top navigation bar
    │   └── RegistrationForm.jsx   # Validated student registration form
    ├── data/
    │   ├── eventImages.js         # Verified campus-event image URLs and category fallbacks
    │   └── events.js              # Sample college events, categories, and sample registrations
    ├── pages/
    │   ├── BrowseEvents.jsx       # Event catalog with search input and category dropdown
    │   ├── EventDetails.jsx       # Full details view for a single event
    │   ├── Home.jsx               # Home dashboard with categories and upcoming events
    │   ├── MyBookmarks.jsx        # Persisted bookmarked events
    │   ├── MyBookmarks.module.css # Bookmarks empty-state styles
    │   ├── MyRegistrations.jsx    # List and details view of student registrations
    │   ├── OrganizerDashboard.jsx # Event stats, registration summary table, and create-event form
    │   └── Register.jsx           # Event registration page wrapper
    ├── hooks/
    │   └── useBookmarks.js        # Synchronizes bookmark state across components
    ├── services/
    │   ├── capacity.js            # Capacity, booking quantity, and number-format rules
    │   ├── capacity.test.js       # Capacity, booking quantity, and formatting tests
    │   ├── countdown.js           # Event start parsing and countdown calculations
    │   ├── countdown.test.js      # Countdown boundary and timer tests
    │   ├── storage.js             # LocalStorage persistence, bookmarks, and registration rules
    │   └── storage.test.js        # Storage and registration regression tests
    ├── App.jsx                    # Route definitions and layout wrapper
    ├── main.jsx                   # React application entry point
    ├── index.css                  # Existing component, form, and table styles
    └── theme.css                  # Campus Pulse visual design system and responsive layouts
```

---

## 9. Architecture Explanation

The application follows a layered client-side React architecture:

1. **Routing Layer (`src/App.jsx`):** Uses `BrowserRouter` and `Routes` from `react-router-dom` to map URLs to page components inside a shared layout with `Navbar`.
2. **Page Layer (`src/pages/`):** Each route renders a dedicated page component that coordinates state and passes props to reusable UI components.
3. **Component Layer (`src/components/`):** Reusable building blocks (`Navbar`, `EventCard`, `EventList`, `RegistrationForm`) handle presentation and local form inputs.
4. **Data & Service Layer (`src/data/events.js` & `src/services/storage.js`):**
   - `events.js` holds the initial seed data (`sampleEvents`, `EVENT_CATEGORIES`, `sampleRegistrations`).
   - `storage.js` seeds localStorage on first read, persists organizer-created events, student registrations, and event bookmarks, removes stale bookmark IDs, corrects and persists legacy capacities above 5,000, checks duplicate registrations and seat availability, and counts booked seats.

---

## 10. Description of Every Page

1. **Home (`/`, `Home.jsx`)**
   - Introduces Campus Pulse with event search, category shortcuts, a featured upcoming event, and a selection of upcoming events.
2. **Browse Events (`/events`, `BrowseEvents.jsx`)**
   - Displays all campus events with live search across title, description, venue, and organizer, plus a category filter that can be combined with search.
3. **Event Details (`/events/:id`, `EventDetails.jsx`)**
   - Displays event details, a live start countdown for future events, and live capacity/registered/remaining seat counts. Past events show an ended label, and registration is disabled when full.
4. **Event Registration (`/register/:id` and `/register`, `Register.jsx`)**
   - Displays the selected event and capacity, validates student details and a quantity of 1 to 8 seats, prevents duplicate/over-capacity bookings, and saves successful registrations. The `/register` route lets students choose an available event.
5. **My Registrations (`/my-registrations`, `MyRegistrations.jsx`)**
   - Lists persisted bookings with seat quantities and status, and provides a toggleable details panel and an empty state.
6. **My Bookmarks (`/my-bookmarks`, `MyBookmarks.jsx`)**
   - Displays saved events, reuses event cards, and allows bookmarks to be removed from the list.
7. **Organizer Dashboard (`/organizer`, `OrganizerDashboard.jsx`)**
   - Displays live event and registration totals, a per-event capacity summary, and validated forms for creating and editing persistent events. Capacity must be a whole number between 1 and 5,000.

---

## 11. Implemented Features

- Search events by title, description, venue, or organizer, and combine search with category filters.
- Seed and persist events and registrations in browser localStorage.
- Validate student registration fields, reject duplicate email/roll-number registrations for the same event, and enforce event capacity.
- Create events with required-field, calendar-date, and whole-number capacity validation from 1 to 5,000.
- Edit existing events while enforcing a maximum capacity of 5,000 seats in both the form and storage service.
- Automatically correct and persist legacy event capacities above 5,000 without changing valid capacities.
- Limit each booking to 1 to 8 seats and enforce the limit in both the registration form and storage service.
- Prevent registrations for invalid-capacity events and reject bookings that exceed remaining seats.
- Display capacity, registration, and seat counts with thousands separators.
- Calculate registration counts and remaining seats from persisted registrations.
- Bookmark and remove campus events from event cards, event details, and My Bookmarks; bookmark IDs persist in localStorage, are de-duplicated, and stale event IDs are cleaned up.
- Show empty, invalid-event, and full-event states with navigation options.
- Display a live days/hours/minutes/seconds countdown for events whose full local start date and time are in the future; started/past events never show a countdown.
- Interpret event date/time strings in the browser's local timezone because the event schema has no timezone field.
- Support responsive event grids, navigation, forms, and horizontally scrollable dashboard tables.

---

## 12. Event Data Structure

Each event object in `src/data/events.js` follows this schema. `imageUrl` is optional for organizer-created events; cards use a category photo fallback if it is omitted.

```js
{
  id: "evt-1",
  title: "AI & Cloud Computing Symposium",
  description: "Full description of the event...",
  category: "Technical",
  date: "2027-03-15",
  time: "10:00 AM - 04:00 PM",
  venue: "Main Auditorium, Block A",
  organizer: "ACM Student Chapter",
  capacity: 150,
  imageUrl: "https://images.unsplash.com/..."
}
```

Seed event dates are in 2027 so a fresh install has upcoming events to discover. Existing browser-stored events are not overwritten when the sample dates change.

The sample events use distinct campus-relevant images from Unsplash. `EventImage` tries the event image, then a category image, and finally a styled icon fallback; images use descriptive alt text and are cropped without stretching.

Supported categories (`EVENT_CATEGORIES`):
- `Technical`
- `Workshop`
- `Hackathon`
- `Cultural`
- `Sports`
- `Entrepreneurship`

---

## 13. Registration Workflow

1. Student browses events on `/` or `/events` and clicks **View Details** on an event card.
2. On `/events/:id`, the student reviews the schedule, venue, organizer, and remaining capacity, then clicks **Register for Event**.
3. On `/register/:id`, the student fills out:
   - Student Name
   - Student Email
   - Roll Number
   - Department
   - Year of Study
4. On submission:
   - Validate all fields and show inline errors if invalid.
   - Check `isDuplicateRegistration(eventId, email, rollNumber)` and block if already registered.
   - Check if `capacity` is already reached.
   - Save the registration record to `localStorage` via `saveRegistration()`.
   - Show confirmation feedback and allow viewing the entry on `/my-registrations`.

---

## 14. Organizer Workflow

1. Organizer navigates to `/organizer`.
2. Reviews total events, total registrations, and the per-event registration summary table.
3. Fills out the **Create New Event** form (`title`, `description`, `category`, `date`, `time`, `venue`, `organizer`, `capacity`).
4. On submission:
   - Validate all fields (non-empty strings, valid date, positive integer capacity).
   - Generate a unique event ID (e.g., `evt-${Date.now()}`).
   - Persist the event to `localStorage` via `saveEvent()`.
   - Refresh the dashboard counts/table and ensure the new event appears on `/events` and `/`.

---

## 15. Functional Acceptance Criteria

- Typing in the search bar on `/events` filters the displayed event cards in real time.
- Selecting a category from the dropdown filters events to that category (and works together with search).
- Submitting the registration form with invalid or missing fields displays clear validation errors without saving.
- Submitting valid registration details saves the record to `localStorage`, persists across browser refreshes, and appears under **My Registrations**.
- Attempting to register again for the same event with the same email or roll number is blocked with an informative message.
- Event registration counts on **Event Details** and **Organizer Dashboard** update dynamically when new registrations are added.
- Creating a new event in **Organizer Dashboard** validates inputs, saves to `localStorage`, updates dashboard metrics, and makes the event visible on **Home** and **Browse Events**.
- Empty states (no search results, no registrations) and invalid route IDs (`/events/invalid-id`) display clear messages and navigation links.
- All pages are readable and usable on both desktop and mobile screen widths.

---

## 16. Verification

Run `npm test` for storage and registration regression tests, then `npm run build` to verify the production bundle. The manual browser checklist in Section 18 covers route navigation, filtering, registration, organizer event creation, persistence, and responsive layouts.

---

## 17. GitHub Collaboration Workflow

The codebase is organized so three team members can work in parallel with minimal merge conflicts:

- **Team Member 1 — Event Listing & Event Cards:**
  - Files: `src/pages/Home.jsx`, `src/pages/BrowseEvents.jsx`, `src/components/EventList.jsx`, `src/components/EventCard.jsx`
  - Focus: Search input filtering, category dropdown filtering, category quick-links, empty states.
- **Team Member 2 — Registration Functionality:**
  - Files: `src/services/storage.js` (registration methods), `src/components/RegistrationForm.jsx`, `src/pages/Register.jsx`, `src/pages/EventDetails.jsx`, `src/pages/MyRegistrations.jsx`
  - Focus: Form validation, `localStorage` persistence, duplicate prevention, dynamic seat counts, registration details view.
- **Team Member 3 — Organizer Dashboard & UI Improvements:**
  - Files: `src/services/storage.js` (event creation methods), `src/pages/OrganizerDashboard.jsx`, `src/components/Navbar.jsx`, `src/index.css`
  - Focus: Organizer event creation persistence, validation, dynamic summary stats, responsive layout and UI styling.

### Recommended Branching Steps
1. Create a feature branch from `main`:
   ```bash
   git checkout -b feat/event-filtering
   ```
2. Commit focused changes cleanly:
   ```bash
   git add .
   git commit -m "Implement search and category filtering on BrowseEvents"
   ```
3. Pull latest `main`, resolve any conflicts in `storage.js` or `index.css`, and open a Pull Request for team review.

---

## 18. Testing Instructions

Run this manual verification checklist after changes:

1. **Application Boot & Navigation:**
   - Run `npm run dev` and verify all routes (`/`, `/events`, `/events/evt-1`, `/register/evt-1`, `/my-bookmarks`, `/my-registrations`, `/organizer`) load without console errors.
   - Bookmark an event from its card, verify the state on the event details and My Bookmarks pages, remove it, and refresh to verify persistence.
2. **Search & Category Filtering:**
   - On `/events`, search for `"Hack"` and confirm matching events appear.
   - Select `"Workshop"` from the category dropdown and verify only Workshop events are shown.
   - Search for a non-existent term (e.g., `"zzzz"`) and confirm the empty state appears.
3. **Registration Validation & Persistence:**
   - Submit an empty registration form and verify validation messages appear.
   - Submit valid registration details, refresh the browser, and confirm the registration appears on `/my-registrations` and the registration count increments on `/events/:id` and `/organizer`.
   - Attempt to register again for the same event with the same email or roll number and verify duplicate prevention blocks it.
4. **Organizer Event Creation:**
   - Submit an incomplete event form on `/organizer` and confirm validation errors appear.
   - Create a valid event, refresh the browser, and verify the new event appears in the Organizer table and on `/events`.
5. **Production Build & Responsiveness:**
   - Run `npm test` and ensure all tests pass.
   - Run `npm run build` and ensure it completes with zero errors.
   - Inspect all pages at mobile (`375px`) and desktop (`1280px`) widths using browser DevTools.
