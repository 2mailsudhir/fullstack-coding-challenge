import styled from 'styled-components';
import { tokens } from '../styles/GlobalStyle';
import { RecordCounts, RecordType } from '../types/record';

const Bar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
`;

const Tabs = styled.div`
  display: flex;
  gap: 6px;
  background: ${tokens.color.surface};
  border: 1px solid ${tokens.color.border};
  border-radius: 999px;
  padding: 4px;
`;

const Tab = styled.button<{ $active: boolean }>`
  border: none;
  padding: 7px 16px;
  border-radius: 999px;
  font-weight: 600;
  font-size: 0.88rem;
  background: ${({ $active }) => ($active ? tokens.color.primary : 'transparent')};
  color: ${({ $active }) => ($active ? '#fff' : tokens.color.inkMuted)};
  transition: background 0.15s ease;
`;

const CountsWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  line-height: 1.3;
`;

const Count = styled.span`
  color: ${tokens.color.ink};
  font-size: 0.9rem;
  font-weight: 600;
`;

const Breakdown = styled.span`
  color: ${tokens.color.inkMuted};
  font-size: 0.78rem;
`;

const AddButton = styled.button`
  border: none;
  background: ${tokens.color.accent};
  color: #fff;
  font-weight: 600;
  padding: 10px 18px;
  border-radius: ${tokens.radius};
  transition: background 0.15s ease;

  &:hover {
    background: ${tokens.color.accentDark};
  }
`;

const Right = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

interface FilterBarProps {
  typeFilter: RecordType | 'all';
  onTypeFilterChange: (type: RecordType | 'all') => void;
  total: number;
  counts: RecordCounts;
  onAdd: () => void;
}

export function FilterBar({ typeFilter, onTypeFilterChange, total, counts, onAdd }: FilterBarProps) {
  return (
    <Bar>
      <Tabs role="tablist" aria-label="Filter by type">
        <Tab
          type="button"
          role="tab"
          $active={typeFilter === 'all'}
          aria-selected={typeFilter === 'all'}
          onClick={() => onTypeFilterChange('all')}
        >
          All
        </Tab>
        <Tab
          type="button"
          role="tab"
          $active={typeFilter === 'ambulance'}
          aria-selected={typeFilter === 'ambulance'}
          onClick={() => onTypeFilterChange('ambulance')}
        >
          Ambulances
        </Tab>
        <Tab
          type="button"
          role="tab"
          $active={typeFilter === 'doctor'}
          aria-selected={typeFilter === 'doctor'}
          onClick={() => onTypeFilterChange('doctor')}
        >
          Doctors
        </Tab>
      </Tabs>

      <Right>
        <CountsWrap>
          <Count>
            {total} {total === 1 ? 'result' : 'results'}
          </Count>
          <Breakdown>
            {counts.ambulance} ambulance{counts.ambulance === 1 ? '' : 's'} &middot; {counts.doctor} doctor
            {counts.doctor === 1 ? '' : 's'} in total
          </Breakdown>
        </CountsWrap>
        <AddButton type="button" onClick={onAdd}>
          + Add record
        </AddButton>
      </Right>
    </Bar>
  );
}
