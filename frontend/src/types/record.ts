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

export interface RecordCounts {
  ambulance: number;
  doctor: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  counts: RecordCounts;
}

/** Fields a user can submit through the create/edit form. */
export interface RecordFormValues {
  type: RecordType;
  title: string;
  description: string;
  location: string;
  imageUrl?: string;
}
