import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import {
  BOOKMARKS_STORAGE_KEY,
  EVENTS_STORAGE_KEY,
  REGISTRATIONS_STORAGE_KEY,
  addBookmark,
  getBookmarkedEventIds,
  getBookmarkedEvents,
  getEventById,
  getEventRegistrationCount,
  getEvents,
  getRegistrations,
  getTotalRegisteredSeats,
  isDuplicateRegistration,
  removeBookmark,
  saveEvent,
  saveRegistration,
  subscribeToBookmarks,
  updateEvent,
} from './storage.js';
import { sampleEvents, sampleRegistrations } from '../data/events.js';
import { getRemainingSeats } from './capacity.js';
import { getEventStartTimestamp } from './countdown.js';

const storedValues = new Map();
let failWrites = false;

globalThis.window = {
  localStorage: {
    getItem(key) {
      return storedValues.has(key) ? storedValues.get(key) : null;
    },
    setItem(key, value) {
      if (failWrites) throw new Error('Storage write blocked');
      storedValues.set(key, value);
    },
  },
};

beforeEach(() => {
  storedValues.clear();
  failWrites = false;
});

function makeUpcomingEvent(overrides = {}) {
  const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const localDate = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
  return {
    ...sampleEvents[0],
    date: localDate,
    time: '11:59 PM',
    ...overrides,
  };
}

function makeEventStartingAt(timestamp, overrides = {}) {
  const start = new Date(timestamp);
  const localDate = [
    start.getFullYear(),
    String(start.getMonth() + 1).padStart(2, '0'),
    String(start.getDate()).padStart(2, '0'),
  ].join('-');
  const localTime = `${String(start.getHours()).padStart(2, '0')}:${String(
    start.getMinutes()
  ).padStart(2, '0')}`;
  return makeUpcomingEvent({
    date: localDate,
    time: localTime,
    ...overrides,
  });
}

test('seeds each collection from sample data and keeps it in storage', () => {
  assert.deepEqual(getEvents(), sampleEvents);
  assert.deepEqual(getRegistrations(), sampleRegistrations);
  assert.deepEqual(JSON.parse(storedValues.get(EVENTS_STORAGE_KEY)), sampleEvents);
  assert.deepEqual(JSON.parse(storedValues.get(REGISTRATIONS_STORAGE_KEY)), sampleRegistrations);
});

test('recovers malformed persisted JSON with sample data', () => {
  storedValues.set(EVENTS_STORAGE_KEY, '{invalid json');
  const originalError = console.error;
  console.error = () => {};
  try {
    assert.deepEqual(getEvents(), sampleEvents);
  } finally {
    console.error = originalError;
  }
  assert.deepEqual(JSON.parse(storedValues.get(EVENTS_STORAGE_KEY)), sampleEvents);
});

test('adds bookmarks once and persists them for later reads', () => {
  const events = sampleEvents.slice(0, 1);
  storedValues.set(EVENTS_STORAGE_KEY, JSON.stringify(events));

  assert.equal(addBookmark(events[0].id).success, true);
  assert.equal(addBookmark(events[0].id).success, true);
  assert.deepEqual(getBookmarkedEventIds(), [events[0].id]);
  assert.deepEqual(
    JSON.parse(storedValues.get(BOOKMARKS_STORAGE_KEY)),
    [events[0].id]
  );
  assert.deepEqual(getBookmarkedEvents(), events);
});

test('removes a bookmark without deleting its event or changing registrations', () => {
  const event = { ...sampleEvents[0], capacity: 75 };
  const registrations = [
    { id: 'existing-registration', eventId: event.id, quantity: 2 },
  ];
  storedValues.set(EVENTS_STORAGE_KEY, JSON.stringify([event]));
  storedValues.set(REGISTRATIONS_STORAGE_KEY, JSON.stringify(registrations));
  assert.equal(addBookmark(event.id).success, true);

  const eventDataBeforeRemoval = storedValues.get(EVENTS_STORAGE_KEY);
  const registrationsBeforeRemoval = storedValues.get(REGISTRATIONS_STORAGE_KEY);
  assert.equal(removeBookmark(event.id).success, true);

  assert.deepEqual(getBookmarkedEventIds(), []);
  assert.deepEqual(JSON.parse(storedValues.get(EVENTS_STORAGE_KEY)), [event]);
  assert.equal(storedValues.get(EVENTS_STORAGE_KEY), eventDataBeforeRemoval);
  assert.equal(storedValues.get(REGISTRATIONS_STORAGE_KEY), registrationsBeforeRemoval);
  assert.equal(getEventRegistrationCount(event.id), 2);
  assert.equal(getEventById(event.id).capacity, 75);
});

test('bookmarks multiple different event IDs without replacing each other', () => {
  const events = sampleEvents.slice(0, 3);
  storedValues.set(EVENTS_STORAGE_KEY, JSON.stringify(events));

  for (const event of events) assert.equal(addBookmark(event.id).success, true);

  assert.deepEqual(
    getBookmarkedEventIds(),
    events.map((event) => event.id)
  );
});

test('recovers missing and malformed bookmark storage safely', () => {
  const originalError = console.error;
  console.error = () => {};
  try {
    assert.deepEqual(getBookmarkedEventIds(), []);
    assert.equal(storedValues.get(BOOKMARKS_STORAGE_KEY), '[]');

    storedValues.set(BOOKMARKS_STORAGE_KEY, '{invalid json');
    assert.deepEqual(getBookmarkedEventIds(), []);
    assert.equal(storedValues.get(BOOKMARKS_STORAGE_KEY), '[]');
  } finally {
    console.error = originalError;
  }
});

test('removes duplicate, invalid, and stale event IDs from persisted bookmarks', () => {
  const event = sampleEvents[0];
  storedValues.set(EVENTS_STORAGE_KEY, JSON.stringify([event]));
  storedValues.set(
    BOOKMARKS_STORAGE_KEY,
    JSON.stringify([event.id, 'deleted-event', event.id, null])
  );

  assert.deepEqual(getBookmarkedEventIds(), [event.id]);
  assert.deepEqual(
    JSON.parse(storedValues.get(BOOKMARKS_STORAGE_KEY)),
    [event.id]
  );
});

test('notifies mounted bookmark views when bookmarks change', () => {
  const event = sampleEvents[0];
  storedValues.set(EVENTS_STORAGE_KEY, JSON.stringify([event]));
  let notifications = 0;
  const unsubscribe = subscribeToBookmarks(() => {
    notifications += 1;
  });

  addBookmark(event.id);
  removeBookmark(event.id);
  unsubscribe();
  addBookmark(event.id);

  assert.equal(notifications, 2);
});

test('creates distinct event IDs when events are saved in the same millisecond', () => {
  const originalNow = Date.now;
  Date.now = () => 12345;
  try {
    const first = saveEvent({ title: 'First', capacity: 2 });
    const second = saveEvent({ title: 'Second', capacity: 2 });

    assert.equal(first.success, true);
    assert.equal(second.success, true);
    assert.notEqual(first.event.id, second.event.id);
    assert.equal(second.event.capacity, 2);
  } finally {
    Date.now = originalNow;
  }
});

test('enforces the capacity limit when creating and editing events', () => {
  const minimum = saveEvent({ title: 'Minimum capacity', capacity: '1' });
  const maximum = saveEvent({ title: 'Maximum capacity', capacity: '5000' });
  assert.equal(minimum.success, true);
  assert.equal(minimum.event.capacity, 1);
  assert.equal(maximum.success, true);
  assert.equal(maximum.event.capacity, 5000);

  for (const capacity of ['', 'not-a-number', '1e3', '1.5', 0, -1, 1.5, 5001]) {
    assert.equal(
      saveEvent({ title: 'Invalid capacity', capacity }).success,
      false,
      `Expected capacity ${String(capacity)} to be rejected`
    );
  }

  const updateResult = updateEvent(minimum.event.id, {
    ...minimum.event,
    capacity: '5000',
  });
  assert.equal(updateResult.success, true);
  assert.equal(updateResult.event.capacity, 5000);
  for (const capacity of ['', 'not-a-number', '1e3', '1.5', 0, -1, 1.5, 5001]) {
    assert.equal(
      updateEvent(minimum.event.id, { ...updateResult.event, capacity }).success,
      false,
      `Expected edited capacity ${String(capacity)} to be rejected`
    );
  }
});

test('persists registration, counts seats, and rejects duplicate email or roll number', () => {
  const event = makeUpcomingEvent({ id: 'test-event', capacity: 3 });
  storedValues.set(EVENTS_STORAGE_KEY, JSON.stringify([event]));
  storedValues.set(REGISTRATIONS_STORAGE_KEY, JSON.stringify([]));

  const registration = {
    eventId: event.id,
    studentName: 'Test Student',
    email: 'student@example.edu',
    rollNumber: 'TEST-001',
    department: 'Testing',
    yearOfStudy: '1st Year',
    quantity: 1,
  };

  const saved = saveRegistration(registration);
  assert.equal(saved.success, true);
  assert.equal(getEventRegistrationCount(event.id), 1);
  assert.equal(
    isDuplicateRegistration(event.id, 'STUDENT@example.edu', 'different-roll'),
    true
  );
  assert.equal(
    isDuplicateRegistration(event.id, 'different@example.edu', 'test-001'),
    true
  );
  assert.equal(
    saveRegistration({ ...registration, email: 'different@example.edu' }).success,
    false
  );
  assert.equal(
    saveRegistration({ ...registration, email: 'different@example.edu', rollNumber: 'OTHER-001' }).success,
    true
  );
  const savedRegistrations = JSON.parse(storedValues.get(REGISTRATIONS_STORAGE_KEY));
  assert.equal(savedRegistrations.length, 2);
  assert.notEqual(savedRegistrations[0].id, savedRegistrations[1].id);
  assert.equal(
    updateEvent(event.id, { ...event, capacity: 1 }).success,
    false,
    'An edit must not set capacity below the existing registration count'
  );
});

test('enforces capacity at the final available seat and rejects unknown events', () => {
  const event = makeUpcomingEvent({ id: 'full-event', capacity: 1 });
  storedValues.set(EVENTS_STORAGE_KEY, JSON.stringify([event]));
  storedValues.set(REGISTRATIONS_STORAGE_KEY, JSON.stringify([]));

  const registration = {
    eventId: event.id,
    studentName: 'First Student',
    email: 'first@example.edu',
    rollNumber: 'FIRST-001',
    department: 'Testing',
    yearOfStudy: '1st Year',
    quantity: 1,
  };
  assert.equal(saveRegistration(registration).success, true);
  assert.equal(getRemainingSeats(event.capacity, getEventRegistrationCount(event.id)), 0);

  const fullResult = saveRegistration({
    ...registration,
    email: 'second@example.edu',
    rollNumber: 'SECOND-001',
  });
  assert.equal(fullResult.success, false);
  assert.match(fullResult.message, /fully booked/i);
  assert.equal(getRemainingSeats(event.capacity, getEventRegistrationCount(event.id)), 0);

  const missingEvent = saveRegistration({ eventId: 'missing-event' });
  assert.equal(missingEvent.success, false);
  assert.match(missingEvent.message, /could not be found/i);
});

test('corrects and persists legacy over-limit capacities without changing valid events', () => {
  const oversizedNumber = makeUpcomingEvent({ id: 'legacy-number', capacity: 1e25 });
  const oversizedString = makeUpcomingEvent({ id: 'legacy-string', capacity: '10000' });
  const validEvent = { ...sampleEvents[2], id: 'valid-capacity', capacity: 120 };
  const validMaximumEvent = { ...sampleEvents[3], id: 'valid-maximum', capacity: 5000 };
  const events = [oversizedNumber, oversizedString, validEvent, validMaximumEvent];
  storedValues.set(EVENTS_STORAGE_KEY, JSON.stringify(events));
  storedValues.set(REGISTRATIONS_STORAGE_KEY, JSON.stringify([]));

  const correctedEvents = [
    { ...oversizedNumber, capacity: 5000 },
    { ...oversizedString, capacity: 5000 },
    validEvent,
    validMaximumEvent,
  ];
  assert.deepEqual(getEvents(), correctedEvents);
  assert.deepEqual(
    JSON.parse(storedValues.get(EVENTS_STORAGE_KEY)),
    correctedEvents,
    'Corrected capacities must be written back to storage'
  );
  assert.equal(getEventRegistrationCount('legacy-number'), 0);
  assert.equal(getRemainingSeats(5000, getEventRegistrationCount('legacy-number')), 5000);

  const result = saveRegistration({
    eventId: 'legacy-number',
    email: 'legacy@example.edu',
    rollNumber: 'LEGACY-001',
    quantity: 1,
  });
  assert.equal(result.success, true);
  assert.equal(getEventRegistrationCount('legacy-number'), 1);
  assert.equal(getTotalRegisteredSeats(), 1);
  assert.deepEqual(JSON.parse(storedValues.get(EVENTS_STORAGE_KEY)), correctedEvents);
});

test('accepts one or eight seats and counts all seats booked', () => {
  const event = makeUpcomingEvent({ id: 'quantity-event', capacity: 20 });
  storedValues.set(EVENTS_STORAGE_KEY, JSON.stringify([event]));
  storedValues.set(REGISTRATIONS_STORAGE_KEY, JSON.stringify([]));

  const baseRegistration = {
    eventId: event.id,
    studentName: 'Test Student',
    department: 'Testing',
    yearOfStudy: '1st Year',
  };
  const oneSeat = saveRegistration({
    ...baseRegistration,
    email: 'one@example.edu',
    rollNumber: 'ONE-001',
    quantity: 1,
  });
  const eightSeats = saveRegistration({
    ...baseRegistration,
    email: 'eight@example.edu',
    rollNumber: 'EIGHT-001',
    quantity: 8,
  });

  assert.equal(oneSeat.success, true);
  assert.equal(eightSeats.success, true);
  assert.equal(oneSeat.registration.quantity, 1);
  assert.equal(eightSeats.registration.quantity, 8);
  assert.equal(getEventRegistrationCount(event.id), 9);
  assert.equal(getTotalRegisteredSeats(), 9);
});

test('rejects invalid quantities in the registration service', () => {
  const event = makeUpcomingEvent({ id: 'invalid-quantity-event', capacity: 20 });
  storedValues.set(EVENTS_STORAGE_KEY, JSON.stringify([event]));
  storedValues.set(REGISTRATIONS_STORAGE_KEY, JSON.stringify([]));

  for (const quantity of ['', 'not-a-number', '1e2', '1.5', 0, -1, 1.5, 9]) {
    const result = saveRegistration({
      eventId: event.id,
      email: `invalid-${String(quantity)}@example.edu`,
      rollNumber: `INVALID-${String(quantity)}`,
      quantity,
    });
    assert.equal(result.success, false, `Expected quantity ${String(quantity)} to be rejected`);
    assert.match(result.message, /maximum of 8 seats per booking/i);
  }
  assert.equal(getEventRegistrationCount(event.id), 0);
});

test('rejects bookings larger than remaining seats and never overbooks', () => {
  const event = makeUpcomingEvent({ id: 'partial-event', capacity: 100 });
  const existingRegistrations = Array.from({ length: 12 }, (_, index) => ({
    id: `existing-${index}`,
    eventId: event.id,
    email: `existing-${index}@example.edu`,
    rollNumber: `EXISTING-${index}`,
    quantity: 8,
  }));
  storedValues.set(EVENTS_STORAGE_KEY, JSON.stringify([event]));
  storedValues.set(REGISTRATIONS_STORAGE_KEY, JSON.stringify(existingRegistrations));

  assert.equal(getEventRegistrationCount(event.id), 96);
  const tooManySeats = saveRegistration({
    eventId: event.id,
    email: 'too-many@example.edu',
    rollNumber: 'TOO-MANY-001',
    quantity: 8,
  });
  assert.equal(tooManySeats.success, false);
  assert.match(tooManySeats.message, /only 4 seats remain/i);
  assert.equal(getEventRegistrationCount(event.id), 96);

  const finalSeats = saveRegistration({
    eventId: event.id,
    email: 'final-seats@example.edu',
    rollNumber: 'FINAL-001',
    quantity: 4,
  });
  assert.equal(finalSeats.success, true);
  assert.equal(getEventRegistrationCount(event.id), 100);
  assert.equal(getRemainingSeats(event.capacity, getEventRegistrationCount(event.id)), 0);

  const afterFull = saveRegistration({
    eventId: event.id,
    email: 'after-full@example.edu',
    rollNumber: 'AFTER-FULL-001',
    quantity: 1,
  });
  assert.equal(afterFull.success, false);
  assert.match(afterFull.message, /fully booked/i);
  assert.equal(getRemainingSeats(event.capacity, getEventRegistrationCount(event.id)), 0);
});

test('upcoming events continue to allow registration', () => {
  const event = makeUpcomingEvent({ id: 'upcoming-registration', capacity: 10 });
  storedValues.set(EVENTS_STORAGE_KEY, JSON.stringify([event]));
  storedValues.set(REGISTRATIONS_STORAGE_KEY, JSON.stringify([]));

  const result = saveRegistration({
    eventId: event.id,
    email: 'upcoming@example.edu',
    rollNumber: 'UPCOMING-001',
    quantity: 1,
  });

  assert.equal(result.success, true);
});

test('rejects registration at or after the event start time', () => {
  const originalNow = Date.now;
  const start = new Date(Date.now() + 24 * 60 * 60 * 1000);
  start.setHours(12, 0, 0, 0);
  const event = makeEventStartingAt(start.getTime(), {
    id: 'ended-registration',
    capacity: 10,
  });
  const eventStart = getEventStartTimestamp(event);

  try {
    for (const now of [eventStart, eventStart + 1]) {
      storedValues.set(EVENTS_STORAGE_KEY, JSON.stringify([event]));
      storedValues.set(REGISTRATIONS_STORAGE_KEY, JSON.stringify([]));
      Date.now = () => now;

      const result = saveRegistration({
        eventId: event.id,
        email: `ended-${now}@example.edu`,
        rollNumber: `ENDED-${now}`,
        quantity: 1,
      });

      assert.equal(result.success, false);
      assert.match(result.message, /registration closed.*event has ended/i);
      assert.equal(getEventRegistrationCount(event.id), 0);
    }
  } finally {
    Date.now = originalNow;
  }
});

test('reports browser storage write failures instead of claiming success', () => {
  failWrites = true;
  const originalError = console.error;
  console.error = () => {};
  try {
    const result = saveEvent({ title: 'Unavailable', capacity: 10 });
    assert.equal(result.success, false);
    assert.match(result.message, /unable to save/i);
  } finally {
    console.error = originalError;
  }
});
