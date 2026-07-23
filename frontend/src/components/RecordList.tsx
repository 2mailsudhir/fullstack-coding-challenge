import styled from 'styled-components';
import { HealthRecord } from '../types/record';
import { RecordCard } from './RecordCard';

const Grid = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
`;

interface RecordListProps {
  records: HealthRecord[];
  onEdit: (record: HealthRecord) => void;
  onDelete: (record: HealthRecord) => void;
}

export function RecordList({ records, onEdit, onDelete }: RecordListProps) {
  return (
    <Grid aria-label="Ambulances and doctors">
      {records.map((record) => (
        <RecordCard key={record.id} record={record} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </Grid>
  );
}
