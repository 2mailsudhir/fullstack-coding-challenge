export type RecordType = 'ambulance' | 'doctor';

export interface HealthRecord {
  id: string;
  type: RecordType;
  title: string;
  description: string;
  location: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

/** Shape accepted from clients when creating a record. */
export interface CreateRecordInput {
  type: RecordType;
  title: string;
  description: string;
  location: string;
  imageUrl?: string;
}

/** Shape accepted from clients when updating a record. All fields optional. */
export type UpdateRecordInput = Partial<CreateRecordInput>;

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Counts by type, always computed across the whole dataset (ignoring the
 * active type filter/search) so the UI can show "X ambulances, Y doctors"
 * regardless of which tab is currently selected. */
export interface RecordCounts {
  ambulance: number;
  doctor: number;
}

export interface RecordListResult extends PaginatedResult<HealthRecord> {
  counts: RecordCounts;
}

export interface ListQuery {
  page?: number;
  limit?: number;
  type?: RecordType;
  search?: string;
}
