import { randomUUID } from 'crypto';
import { seedRecords } from './data/seed';
import {
  CreateRecordInput,
  HealthRecord,
  ListQuery,
  RecordListResult,
  UpdateRecordInput,
} from './types';

/**
 * A tiny in-memory "database". Using a class (rather than module-level
 * mutable state) makes the store easy to instantiate fresh in tests,
 * so tests don't leak state into one another.
 */
export class RecordStore {
  private records: HealthRecord[];

  constructor(initial: HealthRecord[] = seedRecords) {
    // Clone so mutations never touch the original seed array.
    this.records = initial.map((record) => ({ ...record }));
  }

  list(query: ListQuery = {}): RecordListResult {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));

    let filtered = this.records;

    if (query.type) {
      filtered = filtered.filter((r) => r.type === query.type);
    }

    if (query.search) {
      const term = query.search.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.title.toLowerCase().includes(term) ||
          r.description.toLowerCase().includes(term) ||
          r.location.toLowerCase().includes(term),
      );
    }

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const start = (page - 1) * limit;
    // Return copies, not the live records, so callers can never mutate
    // the store's internal state (or be surprised by a later update()
    // silently changing an object they're still holding onto).
    const data = filtered.slice(start, start + limit).map((r) => ({ ...r }));

    // Counts always reflect the *whole* dataset, regardless of the active
    // type filter or search term, so the UI can show "12 ambulances, 12
    // doctors" as a stable reference point even while a tab is filtering
    // the visible list down to one type.
    const counts = {
      ambulance: this.records.filter((r) => r.type === 'ambulance').length,
      doctor: this.records.filter((r) => r.type === 'doctor').length,
    };

    return { data, total, page, limit, totalPages, counts };
  }

  getById(id: string): HealthRecord | undefined {
    const record = this.records.find((r) => r.id === id);
    return record ? { ...record } : undefined;
  }

  create(input: CreateRecordInput): HealthRecord {
    const now = new Date().toISOString();
    const record: HealthRecord = {
      id: randomUUID(),
      type: input.type,
      title: input.title,
      description: input.description,
      location: input.location,
      imageUrl: input.imageUrl,
      createdAt: now,
      updatedAt: now,
    };
    this.records.push(record);
    return { ...record };
  }

  update(id: string, input: UpdateRecordInput): HealthRecord | undefined {
    const index = this.records.findIndex((r) => r.id === id);
    if (index === -1) return undefined;

    // Build a brand new object rather than mutating the existing one in
    // place, so any previously-returned copy of this record (e.g. one a
    // caller fetched via getById/list earlier) is unaffected by this update.
    const updatedRecord: HealthRecord = {
      ...this.records[index],
      ...input,
      updatedAt: new Date().toISOString(),
    };
    this.records[index] = updatedRecord;
    return { ...updatedRecord };
  }

  delete(id: string): boolean {
    const index = this.records.findIndex((r) => r.id === id);
    if (index === -1) return false;
    this.records.splice(index, 1);
    return true;
  }
}

/** Singleton store used by the running application. */
export const recordStore = new RecordStore();
