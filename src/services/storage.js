import { sampleEvents, sampleRegistrations } from '../data/events.js';

export const EVENTS_STORAGE_KEY = 'campus_events_data';
export const REGISTRATIONS_STORAGE_KEY = 'campus_registrations_data';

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
  return readCollection(EVENTS_STORAGE_KEY, sampleEvents);
}

export function getEventById(eventId) {
  const events = getEvents();
  return events.find((event) => event.id === eventId) || null;
}

export function saveEvent(newEvent) {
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

export function getRegistrations() {
  return readCollection(REGISTRATIONS_STORAGE_KEY, sampleRegistrations);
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

  if (getEventRegistrationCount(event.id) >= event.capacity) {
    return { success: false, message: 'This event is already full.' };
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
  return registrations.filter((reg) => reg.eventId === eventId).length;
}
