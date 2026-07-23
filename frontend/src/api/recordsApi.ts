import { HealthRecord, PaginatedResult, RecordFormValues, RecordType } from '../types/record';

const BASE_URL = '/api/records';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Request failed with status ${res.status}`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      // response body wasn't JSON; keep the default message
    }
    throw new ApiError(message, res.status);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export interface ListRecordsParams {
  page?: number;
  limit?: number;
  type?: RecordType;
  search?: string;
}

export const recordsApi = {
  async list(params: ListRecordsParams = {}): Promise<PaginatedResult<HealthRecord>> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.type) query.set('type', params.type);
    if (params.search) query.set('search', params.search);

    const res = await fetch(`${BASE_URL}?${query.toString()}`);
    return handleResponse<PaginatedResult<HealthRecord>>(res);
  },

  async getById(id: string): Promise<HealthRecord> {
    const res = await fetch(`${BASE_URL}/${id}`);
    return handleResponse<HealthRecord>(res);
  },

  async create(values: RecordFormValues): Promise<HealthRecord> {
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    });
    return handleResponse<HealthRecord>(res);
  },

  async update(id: string, values: Partial<RecordFormValues>): Promise<HealthRecord> {
    const res = await fetch(`${BASE_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    });
    return handleResponse<HealthRecord>(res);
  },

  async remove(id: string): Promise<void> {
    const res = await fetch(`${BASE_URL}/${id}`, { method: 'DELETE' });
    return handleResponse<void>(res);
  },
};
