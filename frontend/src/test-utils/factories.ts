import { HealthRecord } from '../types/record';

export function makeRecord(overrides: Partial<HealthRecord> = {}): HealthRecord {
  return {
    id: '1',
    type: 'ambulance',
    title: 'Test Ambulance',
    description: 'A test description',
    location: 'Test City',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    ...overrides,
  };
}
