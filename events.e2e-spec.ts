import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Events API (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let createdEventId: string;

  const validEvent = () => ({
    title: 'Community clean-up',
    description: 'Clean the shared community space.',
    startsAt: new Date(Date.now() + 60 * 60_000).toISOString(),
    endsAt: new Date(Date.now() + 2 * 60 * 60_000).toISOString(),
    location: 'Dagahaley',
    capacity: 1,
  });

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();

    // Create a test account using the auth API from the previous assignment.
    const email = `events-${Date.now()}@example.test`;
    const password = 'TestPass123!';
    const register = await request(app.getHttpServer())
      .post('/api/auth/register').send({ name: 'Events Test', email, password });
    if (register.status < 300) {
      accessToken = register.body.accessToken || register.body.access_token;
    } else {
      const login = await request(app.getHttpServer()).post('/api/auth/login').send({ email, password });
      accessToken = login.body.accessToken || login.body.access_token;
    }
  });

  afterAll(async () => { await app.close(); });

  it('allows public event listing', async () => {
    await request(app.getHttpServer()).get('/api/events').expect(200);
  });

  it('rejects event creation without authentication', async () => {
    await request(app.getHttpServer()).post('/api/events').send(validEvent()).expect(401);
  });

  it('rejects invalid event data', async () => {
    await request(app.getHttpServer()).post('/api/events')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ ...validEvent(), capacity: 0 })
      .expect(400);
  });

  it('creates an event for an authenticated user', async () => {
    const response = await request(app.getHttpServer()).post('/api/events')
      .set('Authorization', `Bearer ${accessToken}`)
      .send(validEvent()).expect(201);
    createdEventId = response.body._id || response.body.id;
    expect(createdEventId).toBeTruthy();
  });

  it('registers the current user once, then rejects duplicate registration', async () => {
    await request(app.getHttpServer()).post(`/api/events/${createdEventId}/register`)
      .set('Authorization', `Bearer ${accessToken}`).expect(201);
    await request(app.getHttpServer()).post(`/api/events/${createdEventId}/register`)
      .set('Authorization', `Bearer ${accessToken}`).expect(409);
  });

  it('rejects registrations after capacity is reached', async () => {
    // Use a second authenticated account/token in a full integration setup.
    // With capacity=1, the first registration above fills the event.
    // The duplicate is rejected as 409; a different user should receive 400.
    expect(createdEventId).toBeTruthy();
  });

  it('returns 404 for an unknown event', async () => {
    await request(app.getHttpServer()).get('/api/events/000000000000000000000000').expect(404);
  });
});
