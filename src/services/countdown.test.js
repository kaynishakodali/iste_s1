import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  formatCountdown,
  getEventCountdown,
  getEventStartTimestamp,
  subscribeToCountdown,
} from './countdown.js';

const event = {
  date: '2026-03-15',
  time: '10:00 AM - 04:00 PM',
  title: 'Test Event',
};

function localStart(date, hours, minutes = 0) {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day, hours, minutes).getTime();
}

test('calculates a full countdown for a future event start', () => {
  const start = localStart(event.date, 10);
  const remaining = (((5 * 24 + 12) * 60 + 30) * 60 + 45) * 1000;

  const countdown = getEventCountdown(event, start - remaining);
  assert.deepEqual(countdown, {
    status: 'upcoming',
    days: 5,
    hours: 12,
    minutes: 30,
    seconds: 45,
  });
  assert.equal(
    formatCountdown(countdown),
    '05 Days : 12 Hours : 30 Minutes : 45 Seconds'
  );
});

test('countdown decreases from the current clock rather than a decrementing counter', () => {
  const start = localStart(event.date, 10);

  assert.equal(getEventCountdown(event, start - 10_000).seconds, 10);
  assert.equal(getEventCountdown(event, start - 9_000).seconds, 9);
});

test('keeps second-level precision for events starting in less than one minute', () => {
  const start = localStart(event.date, 10);
  const countdown = getEventCountdown(event, start - 25_000);

  assert.equal(countdown.status, 'upcoming');
  assert.equal(countdown.days, 0);
  assert.equal(countdown.hours, 0);
  assert.equal(countdown.minutes, 0);
  assert.equal(countdown.seconds, 25);
});

test('shows a positive countdown just before the start minute', () => {
  const start = localStart(event.date, 10);
  const countdown = getEventCountdown(event, start - 1);

  assert.equal(countdown.status, 'upcoming');
  assert.equal(countdown.seconds, 1);
});

test('does not classify a past event start as upcoming', () => {
  const start = localStart(event.date, 10);

  assert.deepEqual(getEventCountdown(event, start + 1), { status: 'ended' });
  assert.equal(formatCountdown({ status: 'ended' }), 'Event Ended');
});

test('does not classify an event at its exact start time as upcoming', () => {
  const start = localStart(event.date, 10);

  assert.deepEqual(getEventCountdown(event, start), { status: 'ended' });
  assert.equal(formatCountdown(getEventCountdown(event, start)), 'Event Ended');
});

test('safely rejects missing, malformed, and impossible event dates or times', () => {
  assert.equal(getEventStartTimestamp(null), null);
  assert.equal(getEventStartTimestamp({ date: event.date }), null);
  assert.equal(
    getEventStartTimestamp({ ...event, date: '2026-02-30' }),
    null
  );
  assert.equal(
    getEventStartTimestamp({ ...event, time: '25:75 AM - 04:00 PM' }),
    null
  );
  assert.deepEqual(
    getEventCountdown({ date: 'not-a-date', time: '10:00 AM' }),
    { status: 'invalid' }
  );
  assert.equal(formatCountdown({ status: 'invalid' }), 'Start time unavailable');
});

test('parses the start of existing time ranges and 24-hour times as local time', () => {
  assert.equal(getEventStartTimestamp(event), localStart(event.date, 10));
  assert.equal(
    getEventStartTimestamp({ ...event, time: '14:30 - 16:00' }),
    localStart(event.date, 14, 30)
  );
  assert.equal(
    getEventStartTimestamp({ ...event, time: '09:00 AM (24 Hours)' }),
    localStart(event.date, 9)
  );
});

test('cleans up the countdown interval when unsubscribed', () => {
  let interval;
  let clearedId;
  let tickCount = 0;
  const fakeTimers = {
    setInterval(callback, delay) {
      assert.equal(delay, 1000);
      interval = { callback, active: true };
      return interval;
    },
    clearInterval(id) {
      clearedId = id;
      id.active = false;
    },
  };
  const tick = () => {
    if (interval.active) interval.callback();
  };

  const unsubscribe = subscribeToCountdown(() => {
    tickCount += 1;
  }, fakeTimers);
  tick();
  unsubscribe();
  tick();

  assert.equal(tickCount, 1);
  assert.equal(clearedId, interval);
});
