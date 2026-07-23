import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeRecord } from '../test-utils/factories';
import { RecordForm } from './RecordForm';

describe('RecordForm', () => {
  it('renders "Add a record" heading and empty fields in create mode', () => {
    render(<RecordForm onCancel={jest.fn()} onSubmit={jest.fn()} />);

    expect(screen.getByRole('heading', { name: /add a record/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/title/i)).toHaveValue('');
  });

  it('pre-fills fields with the existing record in edit mode', () => {
    const record = makeRecord({ title: 'Existing Title', location: 'Existing City' });
    render(<RecordForm initialRecord={record} onCancel={jest.fn()} onSubmit={jest.fn()} />);

    expect(screen.getByRole('heading', { name: /edit record/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/title/i)).toHaveValue('Existing Title');
    expect(screen.getByLabelText(/location/i)).toHaveValue('Existing City');
  });

  it('shows a validation error when required fields are empty', async () => {
    const onSubmit = jest.fn();
    render(<RecordForm onCancel={jest.fn()} onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole('button', { name: /add record/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/required/i);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('calls onSubmit with form values when valid', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined);
    render(<RecordForm onCancel={jest.fn()} onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText(/title/i), 'New Doctor');
    await userEvent.type(screen.getByLabelText(/description/i), 'A helpful description');
    await userEvent.type(screen.getByLabelText(/location/i), 'Somewhere');

    await userEvent.click(screen.getByRole('button', { name: /add record/i }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'New Doctor',
        description: 'A helpful description',
        location: 'Somewhere',
      }),
    );
  });

  it('calls onCancel when the Cancel button is clicked', async () => {
    const onCancel = jest.fn();
    render(<RecordForm onCancel={onCancel} onSubmit={jest.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalled();
  });

  it('surfaces an error message if onSubmit rejects', async () => {
    const onSubmit = jest.fn().mockRejectedValue(new Error('Server exploded'));
    render(<RecordForm onCancel={jest.fn()} onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText(/title/i), 'New Doctor');
    await userEvent.type(screen.getByLabelText(/description/i), 'A helpful description');
    await userEvent.type(screen.getByLabelText(/location/i), 'Somewhere');
    await userEvent.click(screen.getByRole('button', { name: /add record/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Server exploded');
  });
});
