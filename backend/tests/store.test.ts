import { RecordStore } from '../src/store';
import { HealthRecord } from '../src/types';

function makeRecords(count: number, type: 'ambulance' | 'doctor' = 'ambulance'): HealthRecord[] {
  const now = new Date().toISOString();
  return Array.from({ length: count }, (_, i) => ({
    id: String(i + 1),
    type,
    title: `${type} ${i + 1}`,
    description: `Description ${i + 1}`,
    location: `Location ${i + 1}`,
    createdAt: now,
    updatedAt: now,
  }));
}

describe('RecordStore', () => {
  describe('list', () => {
    it('returns the first 10 records by default', () => {
      const store = new RecordStore(makeRecords(25));
      const result = store.list();

      expect(result.data).toHaveLength(10);
      expect(result.total).toBe(25);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(3);
    });

    it('paginates correctly on subsequent pages', () => {
      const store = new RecordStore(makeRecords(25));
      const result = store.list({ page: 3, limit: 10 });

      expect(result.data).toHaveLength(5);
      expect(result.page).toBe(3);
    });

    it('filters by type', () => {
      const store = new RecordStore([...makeRecords(3, 'ambulance'), ...makeRecords(2, 'doctor')]);
      const result = store.list({ type: 'doctor' });

      expect(result.total).toBe(2);
      expect(result.data.every((r) => r.type === 'doctor')).toBe(true);
    });

    it('reports type counts across the whole dataset regardless of the active filter', () => {
      const store = new RecordStore([...makeRecords(3, 'ambulance'), ...makeRecords(2, 'doctor')]);

      const filtered = store.list({ type: 'doctor' });
      expect(filtered.counts).toEqual({ ambulance: 3, doctor: 2 });

      const unfiltered = store.list();
      expect(unfiltered.counts).toEqual({ ambulance: 3, doctor: 2 });
    });

    it('filters by a case-insensitive search term across title/description/location', () => {
      const store = new RecordStore(makeRecords(5));
      const result = store.list({ search: 'LOCATION 3' });

      expect(result.total).toBe(1);
      expect(result.data[0].location).toBe('Location 3');
    });

    it('returns an empty result set when there are no records', () => {
      const store = new RecordStore([]);
      const result = store.list();

      expect(result.data).toEqual([]);
      expect(result.total).toBe(0);
      expect(result.totalPages).toBe(1);
      expect(result.counts).toEqual({ ambulance: 0, doctor: 0 });
    });

    it('clamps limit to a sane maximum', () => {
      const store = new RecordStore(makeRecords(150));
      const result = store.list({ limit: 1000 });

      expect(result.limit).toBe(100);
    });
  });

  describe('getById', () => {
    it('returns the matching record', () => {
      const store = new RecordStore(makeRecords(3));
      expect(store.getById('2')?.title).toBe('ambulance 2');
    });

    it('returns undefined when no record matches', () => {
      const store = new RecordStore(makeRecords(3));
      expect(store.getById('missing')).toBeUndefined();
    });
  });

  describe('create', () => {
    it('adds a new record with a generated id and timestamps', () => {
      const store = new RecordStore([]);
      const record = store.create({
        type: 'doctor',
        title: 'Dr. Test',
        description: 'A test doctor',
        location: 'Test City',
      });

      expect(record.id).toBeDefined();
      expect(record.createdAt).toBeDefined();
      expect(record.updatedAt).toBeDefined();
      expect(store.list().total).toBe(1);
    });
  });

  describe('update', () => {
    it('updates an existing record and bumps updatedAt', () => {
      const store = new RecordStore(makeRecords(1));
      const original = store.getById('1')!;

      // Mock the clock for the update call instead of relying on a real-time
      // delay between two `new Date()` calls, which is flaky on fast/CI
      // machines where both calls can land within the same millisecond.
      const laterTimestamp = '2099-01-01T00:00:00.000Z';
      const isoSpy = jest.spyOn(Date.prototype, 'toISOString').mockReturnValueOnce(laterTimestamp);

      const updated = store.update('1', { title: 'New title' });

      isoSpy.mockRestore();

      expect(updated?.title).toBe('New title');
      expect(updated?.updatedAt).toBe(laterTimestamp);
      expect(updated?.updatedAt).not.toBe(original.updatedAt);
    });

    it('returns undefined for a non-existent id', () => {
      const store = new RecordStore([]);
      expect(store.update('missing', { title: 'x' })).toBeUndefined();
    });
  });

  describe('delete', () => {
    it('removes a record and returns true', () => {
      const store = new RecordStore(makeRecords(2));
      expect(store.delete('1')).toBe(true);
      expect(store.list().total).toBe(1);
    });

    it('returns false for a non-existent id', () => {
      const store = new RecordStore(makeRecords(1));
      expect(store.delete('missing')).toBe(false);
    });
  });
});
