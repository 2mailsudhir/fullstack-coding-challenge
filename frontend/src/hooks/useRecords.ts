import { useCallback, useEffect, useState } from 'react';
import { recordsApi } from '../api/recordsApi';
import { HealthRecord, RecordCounts, RecordType } from '../types/record';

const PAGE_SIZE = 10;

export type RequestStatus = 'loading' | 'success' | 'error';

const emptyCounts: RecordCounts = { ambulance: 0, doctor: 0 };

interface UseRecordsResult {
  records: HealthRecord[];
  total: number;
  counts: RecordCounts;
  page: number;
  totalPages: number;
  status: RequestStatus;
  errorMessage: string | null;
  typeFilter: RecordType | 'all';
  setPage: (page: number) => void;
  setTypeFilter: (type: RecordType | 'all') => void;
  refetch: () => void;
}

/**
 * Owns all state related to fetching a page of records: the current
 * page/filter, the request lifecycle (loading/error/success), and the
 * data itself. Keeping this in one hook lets <RecordsPage /> stay a
 * thin presentational component.
 */
export function useRecords(): UseRecordsResult {
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState<RecordCounts>(emptyCounts);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [typeFilter, setTypeFilterState] = useState<RecordType | 'all'>('all');
  const [status, setStatus] = useState<RequestStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const setTypeFilter = useCallback((type: RecordType | 'all') => {
    setTypeFilterState(type);
    setPage(1);
  }, []);

  const refetch = useCallback(() => {
    setReloadToken((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setStatus('loading');
      setErrorMessage(null);
      try {
        const result = await recordsApi.list({
          page,
          limit: PAGE_SIZE,
          type: typeFilter === 'all' ? undefined : typeFilter,
        });
        if (cancelled) return;

        // If a delete (or filter change) left us past the last page that
        // now exists, snap back to the last valid page instead of showing
        // an incorrect "no results" empty state for a filter that still
        // has matches elsewhere.
        if (result.data.length === 0 && result.total > 0 && page > result.totalPages) {
          setPage(result.totalPages);
          return;
        }

        setRecords(result.data);
        setTotal(result.total);
        setTotalPages(result.totalPages);
        setCounts(result.counts);
        setStatus('success');
      } catch (err) {
        if (cancelled) return;
        setErrorMessage(err instanceof Error ? err.message : 'Something went wrong');
        setStatus('error');
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [page, typeFilter, reloadToken]);

  return {
    records,
    total,
    counts,
    page,
    totalPages,
    status,
    errorMessage,
    typeFilter,
    setPage,
    setTypeFilter,
    refetch,
  };
}
