import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeRecord } from '../test-utils/factories';
import { RecordCard } from './RecordCard';

describe('RecordCard', () => {
  it('renders the record title, description and location', () => {
    const record = makeRecord({ title: 'City Ambulance', location: 'Downtown' });
    render(<RecordCard record={record} onEdit={jest.fn()} onDelete={jest.fn()} />);

    expect(screen.getByText('City Ambulance')).toBeInTheDocument();
    expect(screen.getByText('A test description')).toBeInTheDocument();
    expect(screen.getByText(/Downtown/)).toBeInTheDocument();
  });

  it('shows initials placeholder when no image is provided', () => {
    const record = makeRecord({ title: 'Zebra Care', imageUrl: undefined });
    render(<RecordCard record={record} onEdit={jest.fn()} onDelete={jest.fn()} />);

    expect(screen.getByText('Z')).toBeInTheDocument();
  });

  it('calls onEdit with the record when Edit is clicked', async () => {
    const record = makeRecord();
    const onEdit = jest.fn();
    render(<RecordCard record={record} onEdit={onEdit} onDelete={jest.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: /edit/i }));
    expect(onEdit).toHaveBeenCalledWith(record);
  });

  it('calls onDelete with the record when Delete is clicked', async () => {
    const record = makeRecord();
    const onDelete = jest.fn();
    render(<RecordCard record={record} onEdit={jest.fn()} onDelete={onDelete} />);

    await userEvent.click(screen.getByRole('button', { name: /delete/i }));
    expect(onDelete).toHaveBeenCalledWith(record);
  });
});
