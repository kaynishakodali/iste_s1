import { sampleEvents, sampleRegistrations } from '../data/events.js';
import {
  EVENT_CAPACITY_ERROR,
  MAX_EVENT_CAPACITY,
  SEAT_QUANTITY_ERROR,
  formatCount,
  isValidEventCapacity,
  isValidSeatQuantity,
  getRemainingSeats,
} from './capacity.js';
import { getEventCountdown } from './countdown.js';

export const EVENTS_STORAGE_KEY = 'campus_events_data';
export const REGISTRATIONS_STORAGE_KEY = 'campus_registrations_data';
export const BOOKMARKS_STORAGE_KEY = 'campus_event_bookmarks';
const bookmarkSubscribers = new Set();

function readCollection(key, fallback) {
  let stored;
  try {
    stored = window.localStorage.getItem(key);
  } catch (error) {
    console.error(`Unable to read ${key} from browser storage.`, error);
    return fallback;
  }

  if (stored === null) {
    writeCollection(key, fallback);
    return fallback;
  }

  let parsed;
  try {
    parsed = JSON.parse(stored);
  } catch (error) {
    console.error(`Stored ${key} data is not valid JSON. Restoring sample data.`, error);
    writeCollection(key, fallback);
    return fallback;
  }

  if (!Array.isArray(parsed)) {
    console.error(`Stored ${key} data is not a list. Restoring sample data.`);
    writeCollection(key, fallback);
    return fallback;
  }
  return parsed;
}

function writeCollection(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Unable to write ${key} to browser storage.`, error);
    return false;
  }
}

function createUniqueId(prefix, records) {
  const existingIds = new Set(records.map((record) => record.id));
  const timestamp = Date.now();
  let suffix = 0;
  let id = `${prefix}-${timestamp}`;
  while (existingIds.has(id)) {
    suffix += 1;
    id = `${prefix}-${timestamp}-${suffix}`;
  }
  return id;
}

export function getEvents() {
  const events = readCollection(EVENTS_STORAGE_KEY, sampleEvents);
  let hasCorrections = false;
  const correctedEvents = events.map((event) => {
    const capacityValue =
      typeof event?.capacity === 'string' && event.capacity.trim()
        ? Number(event.capacity.trim())
        : event?.capacity;
    if (typeof capacityValue === 'number' && capacityValue > MAX_EVENT_CAPACITY) {
      hasCorrections = true;
      return { ...event, capacity: MAX_EVENT_CAPACITY };
    }
    return event;
  });

  if (hasCorrections) {
    writeCollection(EVENTS_STORAGE_KEY, correctedEvents);
  }
  return correctedEvents;
}

export function getEventById(eventId) {
  const events = getEvents();
  return events.find((event) => event.id === eventId) || null;
}

export function saveEvent(newEvent) {
  if (!isValidEventCapacity(newEvent?.capacity)) {
    return { success: false, message: EVENT_CAPACITY_ERROR };
  }

  const events = getEvents();
  const event = {
    ...newEvent,
    id: createUniqueId('evt', events),
    capacity: Number(newEvent.capacity),
  };

  if (!writeCollection(EVENTS_STORAGE_KEY, [...events, event])) {
    return { success: false, message: 'Unable to save the event in browser storage.' };
  }
  return { success: true, message: 'Event created successfully.', events: [...events, event], event };
}

export function updateEvent(eventId, updates) {
  if (!isValidEventCapacity(updates?.capacity)) {
    return { success: false, message: EVENT_CAPACITY_ERROR };
  }

  const events = getEvents();
  const eventIndex = events.findIndex((event) => event.id === eventId);
  if (eventIndex === -1) {
    return { success: false, message: 'The event could not be found.' };
  }

  const registeredCount = getEventRegistrationCount(eventId);
  if (Number(updates.capacity) < registeredCount) {
    return {
      success: false,
      message: `Capacity cannot be lower than the ${formatCount(registeredCount)} existing registered seats.`,
    };
  }

  const updatedEvent = {
    ...events[eventIndex],
    ...updates,
    id: events[eventIndex].id,
    capacity: Number(updates.capacity),
  };
  const updatedEvents = events.map((event, index) =>
    index === eventIndex ? updatedEvent : event
  );

  if (!writeCollection(EVENTS_STORAGE_KEY, updatedEvents)) {
    return { success: false, message: 'Unable to save the event in browser storage.' };
  }
  return {
    success: true,
    message: 'Event updated successfully.',
    events: updatedEvents,
    event: updatedEvent,
  };
}

export function getRegistrations() {
  return readCollection(REGISTRATIONS_STORAGE_KEY, sampleRegistrations);
}

export function getBookmarkedEventIds() {
  const storedIds = readCollection(BOOKMARKS_STORAGE_KEY, []);
  const existingIds = new Set(
    getEvents()
      .map((event) => event?.id)
      .filter((eventId) => typeof eventId === 'string')
  );
  const bookmarkIds = [
    ...new Set(
      storedIds.filter(
        (eventId) => typeof eventId === 'string' && existingIds.has(eventId)
      )
    ),
  ];

  if (
    bookmarkIds.length !== storedIds.length ||
    bookmarkIds.some((eventId, index) => eventId !== storedIds[index])
  ) {
    writeCollection(BOOKMARKS_STORAGE_KEY, bookmarkIds);
  }
  return bookmarkIds;
}

export function getBookmarkedEvents() {
  const bookmarkedIds = new Set(getBookmarkedEventIds());
  return getEvents().filter((event) => bookmarkedIds.has(event.id));
}

export function addBookmark(eventId) {
  if (typeof eventId !== 'string' || !eventId.trim()) {
    return { success: false, message: 'A valid event is required to add a bookmark.' };
  }

  const event = getEventById(eventId);
  if (!event) {
    return { success: false, message: 'This event could not be found.' };
  }

  const bookmarkIds = getBookmarkedEventIds();
  if (bookmarkIds.includes(event.id)) {
    return { success: true, bookmarked: true, message: 'Event is already bookmarked.' };
  }

  const updatedIds = [...bookmarkIds, event.id];
  if (!writeCollection(BOOKMARKS_STORAGE_KEY, updatedIds)) {
    return { success: false, message: 'Unable to save bookmarks in browser storage.' };
  }
  notifyBookmarkSubscribers();
  return { success: true, bookmarked: true, message: 'Event bookmarked.' };
}

export function removeBookmark(eventId) {
  if (typeof eventId !== 'string' || !eventId.trim()) {
    return { success: false, message: 'A valid event is required to remove a bookmark.' };
  }

  const bookmarkIds = getBookmarkedEventIds();
  if (!bookmarkIds.includes(eventId)) {
    return { success: true, bookmarked: false, message: 'Event is not bookmarked.' };
  }

  const updatedIds = bookmarkIds.filter((savedId) => savedId !== eventId);
  if (!writeCollection(BOOKMARKS_STORAGE_KEY, updatedIds)) {
    return { success: false, message: 'Unable to save bookmarks in browser storage.' };
  }
  notifyBookmarkSubscribers();
  return { success: true, bookmarked: false, message: 'Bookmark removed.' };
}

export function subscribeToBookmarks(listener) {
  bookmarkSubscribers.add(listener);
  const handleStorage = (event) => {
    if (event.key === BOOKMARKS_STORAGE_KEY) listener();
  };
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('storage', handleStorage);
  }

  return () => {
    bookmarkSubscribers.delete(listener);
    if (typeof window !== 'undefined' && window.removeEventListener) {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

function notifyBookmarkSubscribers() {
  bookmarkSubscribers.forEach((listener) => listener());
}

export function isDuplicateRegistration(eventId, email, rollNumber) {
  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedRoll = String(rollNumber).trim().toLowerCase();
  return getRegistrations().some((registration) =>
    registration.eventId === eventId &&
    (
      String(registration.email).trim().toLowerCase() === normalizedEmail ||
      String(registration.rollNumber).trim().toLowerCase() === normalizedRoll
    )
  );
}

export function saveRegistration(registrationData) {
  const event = getEventById(registrationData.eventId);
  if (!event) {
    return { success: false, message: 'The event could not be found.' };
  }

  if (getEventCountdown(event).status === 'ended') {
    return {
      success: false,
      message: 'Registration Closed - This event has ended.',
    };
  }

  if (!isValidEventCapacity(event.capacity)) {
    return {
      success: false,
      message: 'This event has an invalid capacity and cannot accept registrations.',
    };
  }

  if (!isValidSeatQuantity(registrationData.quantity)) {
    return { success: false, message: SEAT_QUANTITY_ERROR };
  }

  const remainingSeats = getRemainingSeats(
    event.capacity,
    getEventRegistrationCount(event.id)
  );
  const requestedSeats = Number(registrationData.quantity);
  if (requestedSeats > remainingSeats) {
    return {
      success: false,
      message:
        remainingSeats === 0
          ? 'Event is fully booked.'
          : `Only ${formatCount(remainingSeats)} seats remain available for this event.`,
    };
  }

  if (isDuplicateRegistration(event.id, registrationData.email, registrationData.rollNumber)) {
    return {
      success: false,
      message: 'You are already registered for this event using this email or roll number.',
    };
  }

  const registrations = getRegistrations();
  const registration = {
    ...registrationData,
    quantity: requestedSeats,
    id: createUniqueId('reg', registrations),
    eventTitle: event.title,
    eventDate: event.date,
    eventVenue: event.venue,
    status: 'Registered',
    registeredAt: new Date().toISOString(),
  };
  if (!writeCollection(REGISTRATIONS_STORAGE_KEY, [...registrations, registration])) {
    return { success: false, message: 'Unable to save the registration in browser storage.' };
  }
  return { success: true, message: 'Registration submitted successfully.', registration };
}

export function getEventRegistrationCount(eventId) {
  const registrations = getRegistrations();
  return registrations
    .filter((registration) => registration.eventId === eventId)
    .reduce((total, registration) => total + getRegistrationQuantity(registration), 0);
}

export function getTotalRegisteredSeats() {
  return getRegistrations().reduce(
    (total, registration) => total + getRegistrationQuantity(registration),
    0
  );
}

function getRegistrationQuantity(registration) {
  if (registration.quantity === undefined) return 1;

  const quantity = Number(registration.quantity);
  return Number.isFinite(quantity) && quantity > 0 ? Math.ceil(quantity) : 1;
}
