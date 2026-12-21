import { useEffect, useState } from 'react';
import {
  formatCountdown,
  getEventCountdown,
  subscribeToCountdown,
} from '../services/countdown.js';

function EventCountdown({ event, onStatusChange }) {
  const [now, setNow] = useState(() => Date.now());
  const countdown = getEventCountdown(event, now);

  useEffect(() => {
    if (countdown.status !== 'upcoming') return undefined;
    return subscribeToCountdown(() => setNow(Date.now()));
  }, [countdown.status]);

  useEffect(() => {
    onStatusChange?.(countdown.status);
  }, [countdown.status, onStatusChange]);

  if (countdown.status === 'invalid') {
    return (
      <div className="event-countdown event-countdown-unavailable" aria-live="off">
        <span className="event-countdown-label">{formatCountdown(countdown)}</span>
      </div>
    );
  }

  if (countdown.status === 'ended') {
    return (
      <div className="event-countdown event-countdown-ended" aria-live="off">
        <span className="event-countdown-label">{formatCountdown(countdown)}</span>
      </div>
    );
  }

  return (
    <div
      className="event-countdown"
      role="timer"
      aria-live="off"
      aria-label={`${formatCountdown(countdown)} until ${event.title} starts`}
    >
      <span className="event-countdown-label">Starts in</span>
      <span className="event-countdown-values">{formatCountdown(countdown)}</span>
    </div>
  );
}

export default EventCountdown;
