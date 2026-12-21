import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import {
  EVENTS_STORAGE_KEY,
  REGISTRATIONS_STORAGE_KEY,
  getEventRegistrationCount,
  getEvents,
  getRegistrations,
  isDuplicateRegistration,
  saveEvent,
  saveRegistration,
} from './storage.js';
import { sampleEvents, sampleRegistrations } from '../data/events.js';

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

test('persists registration, counts seats, and rejects duplicate email or roll number', () => {
  const event = { ...sampleEvents[0], id: 'test-event', capacity: 3 };
  storedValues.set(EVENTS_STORAGE_KEY, JSON.stringify([event]));
  storedValues.set(REGISTRATIONS_STORAGE_KEY, JSON.stringify([]));

  const registration = {
    eventId: event.id,
    studentName: 'Test Student',
    email: 'student@example.edu',
    rollNumber: 'TEST-001',
    department: 'Testing',
    yearOfStudy: '1st Year',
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
});

test('enforces capacity at the final available seat and rejects unknown events', () => {
  const event = { ...sampleEvents[0], id: 'full-event', capacity: 1 };
  storedValues.set(EVENTS_STORAGE_KEY, JSON.stringify([event]));
  storedValues.set(REGISTRATIONS_STORAGE_KEY, JSON.stringify([]));

  const registration = {
    eventId: event.id,
    studentName: 'First Student',
    email: 'first@example.edu',
    rollNumber: 'FIRST-001',
    department: 'Testing',
    yearOfStudy: '1st Year',
  };
  assert.equal(saveRegistration(registration).success, true);

  const fullResult = saveRegistration({
    ...registration,
    email: 'second@example.edu',
    rollNumber: 'SECOND-001',
  });
  assert.equal(fullResult.success, false);
  assert.match(fullResult.message, /full/i);

  const missingEvent = saveRegistration({ eventId: 'missing-event' });
  assert.equal(missingEvent.success, false);
  assert.match(missingEvent.message, /could not be found/i);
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
