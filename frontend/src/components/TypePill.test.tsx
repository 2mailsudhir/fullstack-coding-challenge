import { render, screen } from '@testing-library/react';
import { TypePill } from './TypePill';

describe('TypePill', () => {
  it('renders "Ambulance" for the ambulance type', () => {
    render(<TypePill type="ambulance" />);
    expect(screen.getByText('Ambulance')).toBeInTheDocument();
  });

  it('renders "Doctor" for the doctor type', () => {
    render(<TypePill type="doctor" />);
    expect(screen.getByText('Doctor')).toBeInTheDocument();
  });
});
