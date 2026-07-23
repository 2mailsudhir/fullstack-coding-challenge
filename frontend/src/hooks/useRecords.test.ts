import { renderHook, waitFor } from '@testing-library/react';
import { act } from 'react';
import { makeRecord } from '../test-utils/factories';
import { useRecords } from './useRecords';

const zeroCounts = { ambulance: 0, doctor: 0 };

function mockFetchOnce(body: unknown, ok = true, status = 200) {
  (global.fetch as jest.Mock).mockResolvedValueOnce({
    ok,
    status,
    json: async () => body,
  });
}

describe('useRecords', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it('starts in the loading state and then loads records successfully', async () => {
    mockFetchOnce({
      data: [makeRecord()],
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
      counts: { ambulance: 1, doctor: 0 },
    });

    const { result } = renderHook(() => useRecords());

    expect(result.current.status).toBe('loading');

    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.records).toHaveLength(1);
    expect(result.current.total).toBe(1);
    expect(result.current.counts).toEqual({ ambulance: 1, doctor: 0 });
  });

  it('transitions to the error state when the request fails', async () => {
    mockFetchOnce({ error: 'Boom' }, false, 500);

    const { result } = renderHook(() => useRecords());

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.errorMessage).toBe('Boom');
  });

  it('resets to page 1 when the type filter changes', async () => {
    mockFetchOnce({ data: [], total: 0, page: 1, limit: 10, totalPages: 1, counts: zeroCounts });
    const { result } = renderHook(() => useRecords());
    await waitFor(() => expect(result.current.status).toBe('success'));

    act(() => {
      result.current.setPage(3);
    });
    mockFetchOnce({ data: [], total: 0, page: 3, limit: 10, totalPages: 1, counts: zeroCounts });
    await waitFor(() => expect(result.current.page).toBe(3));

    mockFetchOnce({ data: [], total: 0, page: 1, limit: 10, totalPages: 1, counts: zeroCounts });
    act(() => {
      result.current.setTypeFilter('doctor');
    });

    await waitFor(() => expect(result.current.page).toBe(1));
    expect(result.current.typeFilter).toBe('doctor');
  });

  it('refetch triggers another request', async () => {
    mockFetchOnce({ data: [], total: 0, page: 1, limit: 10, totalPages: 1, counts: zeroCounts });
    const { result } = renderHook(() => useRecords());
    await waitFor(() => expect(result.current.status).toBe('success'));

    mockFetchOnce({
      data: [makeRecord()],
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
      counts: { ambulance: 1, doctor: 0 },
    });
    act(() => {
      result.current.refetch();
    });

    await waitFor(() => expect(result.current.total).toBe(1));
  });

  it('snaps back to the last valid page if the current page becomes empty but records still exist', async () => {
    // Simulate: user is on page 2, deletes the only item there, refetch()
    // is called, and the server now reports totalPages = 1 with an empty
    // page-2 result. The hook should self-correct to page 1 rather than
    // showing an incorrect "no results" state while total > 0.
    mockFetchOnce({
      data: [makeRecord({ id: '11' })],
      total: 11,
      page: 2,
      limit: 10,
      totalPages: 2,
      counts: { ambulance: 11, doctor: 0 },
    });
    const { result } = renderHook(() => useRecords());
    await waitFor(() => expect(result.current.status).toBe('success'));

    // Queue both mocks *before* triggering the page change: act() flushes
    // the resulting effect (and its fetch call) synchronously, so the mock
    // for that call must already be queued when act() is invoked.
    // First response after the "delete": page 2 no longer has any data.
    mockFetchOnce({ data: [], total: 10, page: 2, limit: 10, totalPages: 1, counts: { ambulance: 10, doctor: 0 } });
    // Second response after the hook corrects itself back to page 1.
    mockFetchOnce({
      data: Array.from({ length: 10 }, (_, i) => makeRecord({ id: String(i) })),
      total: 10,
      page: 1,
      limit: 10,
      totalPages: 1,
      counts: { ambulance: 10, doctor: 0 },
    });

    act(() => {
      result.current.setPage(2);
    });

    await waitFor(() => expect(result.current.page).toBe(1));
    await waitFor(() => expect(result.current.records).toHaveLength(10));
    expect(result.current.status).toBe('success');
  });
});
