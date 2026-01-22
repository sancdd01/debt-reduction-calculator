import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import DebtCard from '../DebtCard';
import type { Debt } from '../../types/debt.types';

describe('DebtCard', () => {
  const mockDebt: Debt = {
    id: 'debt-1',
    creditorName: 'Test Credit Card',
    balance: 1000,
    interestRate: 18.5,
    minimumPayment: 50
  };

  const mockOnUpdate = vi.fn();
  const mockOnRemove = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders debt card with all fields', () => {
    render(<DebtCard debt={mockDebt} onUpdate={mockOnUpdate} />);
    
    expect(screen.getByDisplayValue('Test Credit Card')).toBeInTheDocument();
    expect(screen.getByDisplayValue('1000')).toBeInTheDocument();
    expect(screen.getByDisplayValue('18.5')).toBeInTheDocument();
    expect(screen.getByDisplayValue('50')).toBeInTheDocument();
  });

  it('calls onUpdate when creditor name changes', () => {
    render(<DebtCard debt={mockDebt} onUpdate={mockOnUpdate} />);
    
    const creditorInput = screen.getByDisplayValue('Test Credit Card');
    fireEvent.change(creditorInput, { target: { value: 'New Credit Card' } });
    
    expect(mockOnUpdate).toHaveBeenCalledWith('debt-1', { creditorName: 'New Credit Card' });
  });

  it('calls onUpdate when balance changes', () => {
    render(<DebtCard debt={mockDebt} onUpdate={mockOnUpdate} />);
    
    const balanceInput = screen.getByDisplayValue('1000');
    fireEvent.change(balanceInput, { target: { value: '1500' } });
    
    expect(mockOnUpdate).toHaveBeenCalledWith('debt-1', { balance: 1500 });
  });

  it('shows remove button when showRemove is true', () => {
    render(
      <DebtCard 
        debt={mockDebt} 
        onUpdate={mockOnUpdate} 
        onRemove={mockOnRemove}
        showRemove={true}
      />
    );
    
    const removeButton = screen.getByLabelText('Remove debt');
    expect(removeButton).toBeInTheDocument();
    
    fireEvent.click(removeButton);
    expect(mockOnRemove).toHaveBeenCalledWith('debt-1');
  });

  it('shows validation errors for invalid debt', () => {
    const invalidDebt: Debt = {
      id: 'debt-1',
      creditorName: '',
      balance: 0,
      interestRate: -1,
      minimumPayment: 0
    };

    render(<DebtCard debt={invalidDebt} onUpdate={mockOnUpdate} />);
    
    expect(screen.getByText('Creditor name is required')).toBeInTheDocument();
    expect(screen.getByText('Balance must be greater than 0')).toBeInTheDocument();
    expect(screen.getByText('Interest rate must be between 0% and 100%')).toBeInTheDocument();
    expect(screen.getByText('Minimum payment must be greater than 0')).toBeInTheDocument();
  });
});