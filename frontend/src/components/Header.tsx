import styled, { keyframes } from 'styled-components';
import { tokens } from '../styles/GlobalStyle';

const pulse = keyframes`
  0% { transform: scale(0.9); opacity: 0.7; }
  50% { transform: scale(1.25); opacity: 0.25; }
  100% { transform: scale(0.9); opacity: 0.7; }
`;

const Wrapper = styled.header`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 28px clamp(16px, 4vw, 48px) 20px;
`;

const Dot = styled.span`
  position: relative;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: ${tokens.color.accent};
  flex-shrink: 0;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: ${tokens.color.accent};
    animation: ${pulse} 2.2s ease-in-out infinite;
  }
`;

const Title = styled.h1`
  font-size: clamp(1.5rem, 2vw + 1rem, 2rem);
  font-weight: 600;
  color: ${tokens.color.ink};
`;

const Tagline = styled.p`
  margin: 2px 0 0;
  color: ${tokens.color.inkMuted};
  font-size: 0.95rem;
`;

export function Header() {
  return (
    <Wrapper>
      <Dot aria-hidden="true" />
      <div>
        <Title>Nearby Care Directory</Title>
        <Tagline>Find ambulances and doctors close to you, in one click.</Tagline>
      </div>
    </Wrapper>
  );
}
