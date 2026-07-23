import { useState } from 'react';
import styled from 'styled-components';
import { recordsApi } from '../api/recordsApi';
import { useRecords } from '../hooks/useRecords';
import { HealthRecord, RecordFormValues } from '../types/record';
import { FilterBar } from './FilterBar';
import { Header } from './Header';
import { Pagination } from './Pagination';
import { RecordForm } from './RecordForm';
import { RecordList } from './RecordList';
import { EmptyState, ErrorState, LoadingState } from './StatusStates';

const Main = styled.main`
  max-width: 960px;
  margin: 0 auto;
  padding: 0 clamp(16px, 4vw, 48px) 64px;
`;

type FormMode = { kind: 'create' } | { kind: 'edit'; record: HealthRecord } | null;

export function RecordsPage() {
  const {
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
  } = useRecords();

  const [formMode, setFormMode] = useState<FormMode>(null);

  async function handleSubmit(values: RecordFormValues) {
    if (formMode?.kind === 'edit') {
      await recordsApi.update(formMode.record.id, values);
    } else {
      await recordsApi.create(values);
    }
    setFormMode(null);
    refetch();
  }

  async function handleDelete(record: HealthRecord) {
    const confirmed = window.confirm(`Delete "${record.title}"? This can't be undone.`);
    if (!confirmed) return;

    await recordsApi.remove(record.id);
    refetch();
  }

  return (
    <>
      <Header />
      <Main>
        <FilterBar
          typeFilter={typeFilter}
          onTypeFilterChange={setTypeFilter}
          total={total}
          counts={counts}
          onAdd={() => setFormMode({ kind: 'create' })}
        />

        {status === 'loading' && <LoadingState />}

        {status === 'error' && errorMessage && <ErrorState message={errorMessage} onRetry={refetch} />}

        {status === 'success' && records.length === 0 && (
          <EmptyState onAdd={() => setFormMode({ kind: 'create' })} />
        )}

        {status === 'success' && records.length > 0 && (
          <>
            <RecordList
              records={records}
              onEdit={(record) => setFormMode({ kind: 'edit', record })}
              onDelete={handleDelete}
            />
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </Main>

      {formMode && (
        <RecordForm
          initialRecord={formMode.kind === 'edit' ? formMode.record : null}
          onCancel={() => setFormMode(null)}
          onSubmit={handleSubmit}
        />
      )}
    </>
  );
}
