const TWELVE_HOUR_TIME = /^(\d{1,2})(?::([0-5]\d))?\s*(AM|PM)\b/i;
const TWENTY_FOUR_HOUR_TIME = /^([01]?\d|2[0-3]):([0-5]\d)\b/;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function daysInMonth(year, month) {
  const monthLengths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return month === 2 && isLeapYear ? 29 : monthLengths[month - 1];
}

function parseTime(value) {
  const twelveHourMatch = TWELVE_HOUR_TIME.exec(value);
  if (twelveHourMatch) {
    let hours = Number(twelveHourMatch[1]);
    const minutes = Number(twelveHourMatch[2] || 0);
    const meridiem = twelveHourMatch[3].toUpperCase();
    if (hours < 1 || hours > 12) return null;
    hours = (hours % 12) + (meridiem === 'PM' ? 12 : 0);
    return { hours, minutes };
  }

  const twentyFourHourMatch = TWENTY_FOUR_HOUR_TIME.exec(value);
  if (!twentyFourHourMatch) return null;
  return {
    hours: Number(twentyFourHourMatch[1]),
    minutes: Number(twentyFourHourMatch[2]),
  };
}

export function getEventStartTimestamp(event) {
  if (
    !event ||
    typeof event.date !== 'string' ||
    typeof event.time !== 'string'
  ) {
    return null;
  }

  const dateMatch = DATE_PATTERN.exec(event.date);
  const time = parseTime(event.time.trim());
  if (!dateMatch || !time) return null;

  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);
  if (
    year < 1 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > daysInMonth(year, month)
  ) {
    return null;
  }

  // Event records have no timezone field, so interpret the wall time locally.
  const start = new Date(0);
  start.setFullYear(year, month - 1, day);
  start.setHours(time.hours, time.minutes, 0, 0);

  if (
    start.getFullYear() !== year ||
    start.getMonth() !== month - 1 ||
    start.getDate() !== day ||
    start.getHours() !== time.hours ||
    start.getMinutes() !== time.minutes
  ) {
    return null;
  }
  return start.getTime();
}

export function getEventCountdown(event, now = Date.now()) {
  const startTimestamp = getEventStartTimestamp(event);
  if (startTimestamp === null || !Number.isFinite(now)) {
    return { status: 'invalid' };
  }

  const remainingMs = startTimestamp - now;
  if (remainingMs <= 0) {
    return { status: 'ended' };
  }

  let remainingSeconds = Math.ceil(remainingMs / 1000);
  const days = Math.floor(remainingSeconds / 86400);
  remainingSeconds %= 86400;
  const hours = Math.floor(remainingSeconds / 3600);
  remainingSeconds %= 3600;
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  return { status: 'upcoming', days, hours, minutes, seconds };
}

export function formatCountdown(countdown) {
  if (countdown.status === 'ended') return 'Event Ended';
  if (countdown.status !== 'upcoming') return 'Start time unavailable';

  const pad = (value) => String(value).padStart(2, '0');
  return `${pad(countdown.days)} Days : ${pad(countdown.hours)} Hours : ${pad(countdown.minutes)} Minutes : ${pad(countdown.seconds)} Seconds`;
}

export function subscribeToCountdown(onTick, timers = globalThis) {
  const intervalId = timers.setInterval(onTick, 1000);
  return () => timers.clearInterval(intervalId);
}
