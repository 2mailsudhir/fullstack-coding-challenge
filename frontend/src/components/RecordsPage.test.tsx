import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeRecord } from '../test-utils/factories';
import { RecordsPage } from './RecordsPage';

function jsonResponse(body: unknown, ok = true, status = 200) {
  const withDefaults =
    body && typeof body === 'object' && 'data' in body && !('counts' in body)
      ? { ...(body as Record<string, unknown>), counts: { ambulance: 0, doctor: 0 } }
      : body;
  return { ok, status, json: async () => withDefaults };
}

describe('RecordsPage (integration)', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
    window.confirm = jest.fn(() => true);
  });

  it('shows a loading state, then the list of records', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce(
      jsonResponse({
        data: [makeRecord({ id: '1', title: 'First Aid Ambulance' })],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      }),
    );

    render(<RecordsPage />);

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(await screen.findByText('First Aid Ambulance')).toBeInTheDocument();
    expect(screen.getByText('1 result')).toBeInTheDocument();
  });

  it('shows an empty state when there are no records', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce(
      jsonResponse({ data: [], total: 0, page: 1, limit: 10, totalPages: 1 }),
    );

    render(<RecordsPage />);

    expect(await screen.findByText(/no records yet/i)).toBeInTheDocument();
  });

  it('shows an error state with a retry button when the request fails', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce(jsonResponse({ error: 'Server down' }, false, 500));

    render(<RecordsPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Server down');

    (global.fetch as jest.Mock).mockResolvedValueOnce(
      jsonResponse({ data: [makeRecord()], total: 1, page: 1, limit: 10, totalPages: 1 }),
    );
    await userEvent.click(screen.getByRole('button', { name: /try again/i }));

    expect(await screen.findByText('Test Ambulance')).toBeInTheDocument();
  });

  it('deletes a record after confirmation and refetches the list', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce(
      jsonResponse({
        data: [makeRecord({ id: '1', title: 'Removable Record' })],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      }),
    );

    render(<RecordsPage />);
    expect(await screen.findByText('Removable Record')).toBeInTheDocument();

    (global.fetch as jest.Mock).mockResolvedValueOnce({ ok: true, status: 204, json: async () => undefined });
    (global.fetch as jest.Mock).mockResolvedValueOnce(
      jsonResponse({ data: [], total: 0, page: 1, limit: 10, totalPages: 1 }),
    );

    await userEvent.click(screen.getByRole('button', { name: /delete/i }));

    expect(window.confirm).toHaveBeenCalled();
    await waitFor(() => expect(screen.getByText(/no records yet/i)).toBeInTheDocument());
  });
});
