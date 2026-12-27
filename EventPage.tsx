import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CommunityEvent, eventsApi } from '../api';

export function EventPage() {
  const { id = '' } = useParams();
  const [event, setEvent] = useState<CommunityEvent | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    eventsApi.get(id).then(setEvent).catch(() => setMessage('Event not found.'));
  }, [id]);

  async function register() {
    setBusy(true);
    setMessage('');
    try {
      setEvent(await eventsApi.register(id));
      setMessage('You are registered for this event.');
    } catch {
      setMessage('Registration failed. You may already be registered or the event may be full.');
    } finally {
      setBusy(false);
    }
  }

  if (!event) return <main><p>{message || 'Loading event…'}</p></main>;

  return (
    <main>
      <h1>{event.title}</h1>
      <p>{event.description}</p>
      <p><strong>When:</strong> {new Date(event.startsAt).toLocaleString()} – {new Date(event.endsAt).toLocaleString()}</p>
      <p><strong>Where:</strong> {event.location}</p>
      <p><strong>Places:</strong> {event.registrations.length} / {event.capacity}</p>
      <button type="button" disabled={busy || event.registrations.length >= event.capacity} onClick={register}>
        {busy ? 'Registering…' : 'Register'}
      </button>
      {message && <p role="status">{message}</p>}
    </main>
  );
}
