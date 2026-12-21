import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  MAX_EVENT_CAPACITY,
  MAX_SEATS_PER_REGISTRATION,
  formatCount,
  getRemainingSeats,
  isValidEventCapacity,
  isValidSeatQuantity,
} from './capacity.js';

test('accepts capacity values from one through the configured maximum', () => {
  assert.equal(MAX_EVENT_CAPACITY, 5000);
  assert.equal(isValidEventCapacity('1'), true);
  assert.equal(isValidEventCapacity(5000), true);
});

test('rejects empty, non-numeric, fractional, and out-of-range capacities', () => {
  for (const value of ['', ' ', 'not-a-number', '1e3', '1.5', 0, -1, 1.5, 5001, Infinity]) {
    assert.equal(isValidEventCapacity(value), false, `Expected ${String(value)} to be invalid`);
  }
});

test('limits each registration to one through eight whole seats', () => {
  assert.equal(MAX_SEATS_PER_REGISTRATION, 8);
  assert.equal(isValidSeatQuantity('1'), true);
  assert.equal(isValidSeatQuantity(8), true);

  for (const value of ['', ' ', 'not-a-number', '1e2', '1.5', 0, -1, 1.5, 9]) {
    assert.equal(isValidSeatQuantity(value), false, `Expected ${String(value)} to be invalid`);
  }
});

test('formats large counts without scientific notation and clamps remaining seats', () => {
  assert.equal(formatCount(5000), '5,000');
  assert.equal(formatCount(1e25).includes('e'), false);
  assert.equal(formatCount('1e+25').includes('e'), false);
  assert.equal(getRemainingSeats(1, 2), 0);
  assert.equal(getRemainingSeats(5000, 3), 4997);
  assert.equal(getRemainingSeats(5001, 0), 0);
});
