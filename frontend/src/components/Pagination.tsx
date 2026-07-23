import styled from 'styled-components';
import { tokens } from '../styles/GlobalStyle';

const Nav = styled.nav`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 24px;
`;

const PageButton = styled.button<{ $active?: boolean }>`
  min-width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid ${({ $active }) => ($active ? tokens.color.primary : tokens.color.border)};
  background: ${({ $active }) => ($active ? tokens.color.primary : tokens.color.surface)};
  color: ${({ $active }) => ($active ? '#fff' : tokens.color.ink)};
  font-weight: 600;
  font-size: 0.9rem;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

/** Builds a compact page list like: 1 … 4 5 [6] 7 8 … 12 */
function buildPageNumbers(page: number, totalPages: number): (number | 'ellipsis')[] {
  const pages = new Set<number>([1, totalPages, page, page - 1, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);

  const result: (number | 'ellipsis')[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) {
      result.push('ellipsis');
    }
    result.push(p);
  });
  return result;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pageNumbers = buildPageNumbers(page, totalPages);

  return (
    <Nav aria-label="Pagination">
      <PageButton
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        aria-label="Previous page"
      >
        ‹
      </PageButton>

      {pageNumbers.map((p, i) =>
        p === 'ellipsis' ? (
          <span key={`ellipsis-${i}`} aria-hidden="true">
            &hellip;
          </span>
        ) : (
          <PageButton
            key={p}
            type="button"
            $active={p === page}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onPageChange(p)}
          >
            {p}
          </PageButton>
        ),
      )}

      <PageButton
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Next page"
      >
        ›
      </PageButton>
    </Nav>
  );
}
