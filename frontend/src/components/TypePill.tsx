import styled from 'styled-components';
import { tokens } from '../styles/GlobalStyle';
import { RecordType } from '../types/record';

const Pill = styled.span<{ $type: RecordType }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: #fff;
  background: ${({ $type }) => (($type === 'ambulance') ? tokens.color.ambulance : tokens.color.doctor)};
`;

export function TypePill({ type }: { type: RecordType }) {
  return <Pill $type={type}>{type === 'ambulance' ? 'Ambulance' : 'Doctor'}</Pill>;
}
