import { apiFetch } from '../../core/api';

export type CommunityEvent = {
  _id: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  location: string;
  capacity: number;
  registrations: string[];
};

export type CreateEventInput = Omit<CommunityEvent, '_id' | 'registrations'>;

export const eventsApi = {
  list: () => apiFetch<CommunityEvent[]>('/events'),
  get: (id: string) => apiFetch<CommunityEvent>(`/events/${id}`),
  create: (input: CreateEventInput) =>
    apiFetch<CommunityEvent>('/events', { method: 'POST', body: JSON.stringify(input) }),
  register: (id: string) =>
    apiFetch<CommunityEvent>(`/events/${id}/register`, { method: 'POST' }),
};
