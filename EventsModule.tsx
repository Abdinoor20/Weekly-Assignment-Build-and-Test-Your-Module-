import { RouteObject } from 'react-router-dom';
import { EventsPage } from './pages/EventsPage';
import { EventPage } from './pages/EventPage';

export interface PlatformModule {
  id: string;
  name: string;
  routes: RouteObject[];
}

export const EventsModule: PlatformModule = {
  id: 'events',
  name: 'Events',
  routes: [
    { path: '/events', element: <EventsPage /> },
    { path: '/events/:id', element: <EventPage /> },
  ],
};
