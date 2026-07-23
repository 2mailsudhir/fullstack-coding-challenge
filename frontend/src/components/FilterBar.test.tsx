import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FilterBar } from './FilterBar';

const baseCounts = { ambulance: 3, doctor: 2 };

describe('FilterBar', () => {
  it('shows the total result count, pluralised correctly', () => {
    render(
      <FilterBar
        typeFilter="all"
        onTypeFilterChange={jest.fn()}
        total={5}
        counts={baseCounts}
        onAdd={jest.fn()}
      />,
    );
    expect(screen.getByText('5 results')).toBeInTheDocument();
  });

  it('uses singular "result" when total is 1', () => {
    render(
      <FilterBar
        typeFilter="all"
        onTypeFilterChange={jest.fn()}
        total={1}
        counts={baseCounts}
        onAdd={jest.fn()}
      />,
    );
    expect(screen.getByText('1 result')).toBeInTheDocument();
  });

  it('shows the ambulance/doctor breakdown regardless of the active filter', () => {
    render(
      <FilterBar
        typeFilter="doctor"
        onTypeFilterChange={jest.fn()}
        total={2}
        counts={baseCounts}
        onAdd={jest.fn()}
      />,
    );
    expect(screen.getByText(/3 ambulances/)).toBeInTheDocument();
    expect(screen.getByText(/2 doctors/)).toBeInTheDocument();
  });

  it('marks the active tab as selected', () => {
    render(
      <FilterBar
        typeFilter="doctor"
        onTypeFilterChange={jest.fn()}
        total={0}
        counts={baseCounts}
        onAdd={jest.fn()}
      />,
    );
    expect(screen.getByRole('tab', { name: 'Doctors' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'All' })).toHaveAttribute('aria-selected', 'false');
  });

  it('calls onTypeFilterChange when a tab is clicked', async () => {
    const onTypeFilterChange = jest.fn();
    render(
      <FilterBar
        typeFilter="all"
        onTypeFilterChange={onTypeFilterChange}
        total={0}
        counts={baseCounts}
        onAdd={jest.fn()}
      />,
    );

    await userEvent.click(screen.getByRole('tab', { name: 'Ambulances' }));
    expect(onTypeFilterChange).toHaveBeenCalledWith('ambulance');
  });

  it('calls onAdd when the add button is clicked', async () => {
    const onAdd = jest.fn();
    render(
      <FilterBar
        typeFilter="all"
        onTypeFilterChange={jest.fn()}
        total={0}
        counts={baseCounts}
        onAdd={onAdd}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: /add record/i }));
    expect(onAdd).toHaveBeenCalled();
  });
});
