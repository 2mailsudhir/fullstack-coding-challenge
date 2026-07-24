import request from 'supertest';
import { createApp } from '../src/app';
import { RecordStore } from '../src/store';
import { HealthRecord } from '../src/types';

function makeRecords(count: number): HealthRecord[] {
  const now = new Date().toISOString();
  return Array.from({ length: count }, (_, i) => ({
    id: String(i + 1),
    type: i % 2 === 0 ? 'ambulance' : 'doctor',
    title: `Record ${i + 1}`,
    description: `Description ${i + 1}`,
    location: `Location ${i + 1}`,
    createdAt: now,
    updatedAt: now,
  }));
}

describe('/api/records', () => {
  describe('GET /api/records', () => {
    it('returns a paginated list with metadata', async () => {
      const app = createApp(new RecordStore(makeRecords(15)));
      const res = await request(app).get('/api/records');

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(10);
      expect(res.body.total).toBe(15);
      expect(res.body.totalPages).toBe(2);
    });

    it('respects page and limit query params', async () => {
      const app = createApp(new RecordStore(makeRecords(15)));
      const res = await request(app).get('/api/records?page=2&limit=5');

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(5);
      expect(res.body.page).toBe(2);
    });

    it('returns an empty data array when there are no records', async () => {
      const app = createApp(new RecordStore([]));
      const res = await request(app).get('/api/records');

      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
      expect(res.body.total).toBe(0);
    });

    it('includes type counts across the whole dataset, unaffected by the active filter', async () => {
      const app = createApp(new RecordStore(makeRecords(15)));
      const res = await request(app).get('/api/records?type=doctor');

      expect(res.status).toBe(200);
      expect(res.body.counts.ambulance + res.body.counts.doctor).toBe(15);
    });

    it('rejects an invalid type filter', async () => {
      const app = createApp(new RecordStore(makeRecords(3)));
      const res = await request(app).get('/api/records?type=cat');

      expect(res.status).toBe(400);
    });

    it('rejects a non-numeric page param', async () => {
      const app = createApp(new RecordStore(makeRecords(3)));
      const res = await request(app).get('/api/records?page=abc');

      expect(res.status).toBe(400);
    });

    it('rejects a negative page param', async () => {
      const app = createApp(new RecordStore(makeRecords(3)));
      const res = await request(app).get('/api/records?page=-1');

      expect(res.status).toBe(400);
    });

    it('rejects a zero or negative limit param', async () => {
      const app = createApp(new RecordStore(makeRecords(3)));
      const res = await request(app).get('/api/records?limit=0');

      expect(res.status).toBe(400);
    });

    it('rejects a non-integer limit param', async () => {
      const app = createApp(new RecordStore(makeRecords(3)));
      const res = await request(app).get('/api/records?limit=2.5');

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/records/:id', () => {
    it('returns the record when found', async () => {
      const app = createApp(new RecordStore(makeRecords(3)));
      const res = await request(app).get('/api/records/2');

      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Record 2');
    });

    it('returns 404 when not found', async () => {
      const app = createApp(new RecordStore(makeRecords(3)));
      const res = await request(app).get('/api/records/999');

      expect(res.status).toBe(404);
    });
  });

  describe('POST /api/records', () => {
    it('creates a new record', async () => {
      const app = createApp(new RecordStore([]));
      const res = await request(app).post('/api/records').send({
        type: 'doctor',
        title: 'Dr. New',
        description: 'A brand new doctor',
        location: 'New City',
      });

      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.title).toBe('Dr. New');
    });

    it('rejects a request missing required fields', async () => {
      const app = createApp(new RecordStore([]));
      const res = await request(app).post('/api/records').send({ title: 'Missing stuff' });

      expect(res.status).toBe(400);
      expect(res.body.details).toBeDefined();
    });

    it('rejects an invalid type', async () => {
      const app = createApp(new RecordStore([]));
      const res = await request(app).post('/api/records').send({
        type: 'cat',
        title: 'Whiskers',
        description: 'Not a valid type',
        location: 'Somewhere',
      });

      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/records/:id', () => {
    it('updates an existing record', async () => {
      const app = createApp(new RecordStore(makeRecords(1)));
      const res = await request(app).put('/api/records/1').send({ title: 'Updated title' });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Updated title');
    });

    it('returns 404 for a non-existent record', async () => {
      const app = createApp(new RecordStore([]));
      const res = await request(app).put('/api/records/999').send({ title: 'x' });

      expect(res.status).toBe(404);
    });

    it('rejects an invalid update payload', async () => {
      const app = createApp(new RecordStore(makeRecords(1)));
      const res = await request(app).put('/api/records/1').send({ title: '' });

      expect(res.status).toBe(400);
    });

    it('rejects an empty update payload', async () => {
      const app = createApp(new RecordStore(makeRecords(1)));
      const res = await request(app).put('/api/records/1').send({});

      expect(res.status).toBe(400);
    });

    it('ignores immutable fields like id and createdAt in the request body', async () => {
      const app = createApp(new RecordStore(makeRecords(1)));
      const res = await request(app)
        .put('/api/records/1')
        .send({ id: 'hacked-id', createdAt: '1999-01-01T00:00:00.000Z', title: 'Legit update' });

      expect(res.status).toBe(200);
      expect(res.body.id).toBe('1');
      expect(res.body.createdAt).not.toBe('1999-01-01T00:00:00.000Z');
      expect(res.body.title).toBe('Legit update');
    });
  });

  describe('malformed request bodies', () => {
    it('returns 400 for unparsable JSON instead of a 500', async () => {
      const app = createApp(new RecordStore([]));
      const res = await request(app)
        .post('/api/records')
        .set('Content-Type', 'application/json')
        .send('{ this is not valid json');

      expect(res.status).toBe(400);
    });
  });

  describe('DELETE /api/records/:id', () => {
    it('deletes an existing record', async () => {
      const app = createApp(new RecordStore(makeRecords(1)));
      const res = await request(app).delete('/api/records/1');

      expect(res.status).toBe(204);
    });

    it('returns 404 for a non-existent record', async () => {
      const app = createApp(new RecordStore([]));
      const res = await request(app).delete('/api/records/999');

      expect(res.status).toBe(404);
    });
  });
});
