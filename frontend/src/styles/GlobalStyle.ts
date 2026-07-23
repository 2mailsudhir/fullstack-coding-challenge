import { createGlobalStyle } from 'styled-components';

/**
 * Design tokens for the app.
 *
 * Direction: a calm, clinical "dispatch board" feel rather than a
 * generic SaaS look. Deep teal reads as steady/medical; the coral
 * accent is reserved for urgency (the emergency-type pill, primary
 * actions) so it keeps its meaning instead of decorating everything.
 */
export const tokens = {
  color: {
    bg: '#F4F7F7',
    surface: '#FFFFFF',
    ink: '#10242A',
    inkMuted: '#5B6C70',
    border: '#DDE5E5',
    primary: '#0B6E4F',
    primaryDark: '#084F39',
    accent: '#E4572E',
    accentDark: '#C0431F',
    ambulance: '#E4572E',
    doctor: '#0B6E4F',
    danger: '#C0431F',
    dangerBg: '#FBEAE5',
  },
  font: {
    display: "'Newsreader', Georgia, serif",
    body: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  radius: '10px',
  shadow: '0 1px 2px rgba(16, 36, 42, 0.06), 0 4px 12px rgba(16, 36, 42, 0.06)',
};

export const GlobalStyle = createGlobalStyle`
  @import url('https://fonts.googleapis.com/css2?family=Newsreader:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;500;600;700&display=swap');

  * {
    box-sizing: border-box;
  }

  html, body, #root {
    height: 100%;
  }

  body {
    margin: 0;
    background: ${tokens.color.bg};
    color: ${tokens.color.ink};
    font-family: ${tokens.font.body};
    -webkit-font-smoothing: antialiased;
  }

  h1, h2, h3 {
    font-family: ${tokens.font.display};
    margin: 0;
  }

  button, input, select, textarea {
    font-family: inherit;
  }

  button {
    cursor: pointer;
  }

  :focus-visible {
    outline: 3px solid ${tokens.color.primary};
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;
