import styled from 'styled-components';
import { tokens } from '../styles/GlobalStyle';
import { HealthRecord } from '../types/record';
import { TypePill } from './TypePill';

const Card = styled.li`
  list-style: none;
  display: flex;
  gap: 16px;
  background: ${tokens.color.surface};
  border: 1px solid ${tokens.color.border};
  border-radius: ${tokens.radius};
  padding: 16px;
  box-shadow: ${tokens.shadow};
`;

const Thumb = styled.div<{ $image?: string }>`
  width: 88px;
  height: 88px;
  flex-shrink: 0;
  border-radius: 8px;
  background-color: ${tokens.color.bg};
  background-image: ${({ $image }) => ($image ? `url(${$image})` : 'none')};
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${tokens.color.inkMuted};
  font-size: 1.6rem;
  font-family: ${tokens.font.display};
`;

const Body = styled.div`
  flex: 1;
  min-width: 0;
`;

const TopRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
`;

const Title = styled.h3`
  font-size: 1.05rem;
  font-weight: 600;
  color: ${tokens.color.ink};
`;

const Description = styled.p`
  margin: 6px 0 8px;
  color: ${tokens.color.inkMuted};
  font-size: 0.92rem;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
`;

const Location = styled.p`
  margin: 0;
  font-size: 0.85rem;
  color: ${tokens.color.ink};
  display: flex;
  align-items: center;
  gap: 6px;
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 12px;
`;

const ActionButton = styled.button<{ $danger?: boolean }>`
  border: 1px solid ${({ $danger }) => ($danger ? tokens.color.dangerBg : tokens.color.border)};
  background: ${({ $danger }) => ($danger ? tokens.color.dangerBg : 'transparent')};
  color: ${({ $danger }) => ($danger ? tokens.color.danger : tokens.color.ink)};
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  padding: 6px 12px;
  transition: opacity 0.15s ease;

  &:hover {
    opacity: 0.75;
  }
`;

function initials(title: string): string {
  return title.trim().charAt(0).toUpperCase() || '?';
}

interface RecordCardProps {
  record: HealthRecord;
  onEdit: (record: HealthRecord) => void;
  onDelete: (record: HealthRecord) => void;
}

export function RecordCard({ record, onEdit, onDelete }: RecordCardProps) {
  return (
    <Card>
      <Thumb $image={record.imageUrl} aria-hidden="true">
        {!record.imageUrl && initials(record.title)}
      </Thumb>
      <Body>
        <TopRow>
          <Title>{record.title}</Title>
          <TypePill type={record.type} />
        </TopRow>
        <Description>{record.description}</Description>
        <Location>📍 {record.location}</Location>
        <Actions>
          <ActionButton type="button" onClick={() => onEdit(record)}>
            Edit
          </ActionButton>
          <ActionButton type="button" $danger onClick={() => onDelete(record)}>
            Delete
          </ActionButton>
        </Actions>
      </Body>
    </Card>
  );
}
