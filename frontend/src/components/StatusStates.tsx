import styled, { keyframes } from 'styled-components';
import { tokens } from '../styles/GlobalStyle';

const StateWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  text-align: center;
  padding: 64px 24px;
  color: ${tokens.color.inkMuted};
`;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const Spinner = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 3px solid ${tokens.color.border};
  border-top-color: ${tokens.color.primary};
  animation: ${spin} 0.8s linear infinite;
`;

const StateTitle = styled.p`
  margin: 0;
  font-weight: 600;
  color: ${tokens.color.ink};
`;

const StateBody = styled.p`
  margin: 0;
  max-width: 32ch;
`;

const RetryButton = styled.button`
  margin-top: 4px;
  border: 1px solid ${tokens.color.border};
  background: ${tokens.color.surface};
  color: ${tokens.color.ink};
  padding: 8px 18px;
  border-radius: ${tokens.radius};
  font-weight: 600;
  transition: border-color 0.15s ease;

  &:hover {
    border-color: ${tokens.color.primary};
  }
`;

export function LoadingState() {
  return (
    <StateWrapper role="status" aria-live="polite">
      <Spinner />
      <StateBody>Loading nearby ambulances and doctors&hellip;</StateBody>
    </StateWrapper>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <StateWrapper role="alert">
      <StateTitle>We couldn&apos;t load the list</StateTitle>
      <StateBody>{message}</StateBody>
      <RetryButton onClick={onRetry}>Try again</RetryButton>
    </StateWrapper>
  );
}

export function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <StateWrapper>
      <StateTitle>No records yet</StateTitle>
      <StateBody>Add the first ambulance or doctor to get this directory started.</StateBody>
      <RetryButton onClick={onAdd}>Add a record</RetryButton>
    </StateWrapper>
  );
}
