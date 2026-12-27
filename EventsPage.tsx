import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CommunityEvent, eventsApi } from '../api';

export function EventsPage() {
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    eventsApi.list().then(setEvents).catch(() => setError('Could not load events.'));
  }, []);

  return (
    <main>
      <h1>Community events</h1>
      {error && <p role="alert">{error}</p>}
      {events.length === 0 && !error && <p>No events are available yet.</p>}
      <ul>
        {events.map((event) => (
          <li key={event._id}>
            <h2><Link to={`/events/${event._id}`}>{event.title}</Link></h2>
            <p>{new Date(event.startsAt).toLocaleString()} · {event.location}</p>
            <p>{event.registrations.length} / {event.capacity} registered</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
