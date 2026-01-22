import React from 'react';
import { Debt } from '../types/debt.types';
import { validateDebt } from '../utils/validation';
import './DebtCard.css';

interface DebtCardProps {
  debt: Debt;
  onUpdate: (id: string, updates: Partial<Debt>) => void;
  onRemove?: (id: string) => void;
  showRemove?: boolean;
}

const DebtCard: React.FC<DebtCardProps> = ({ debt, onUpdate, onRemove, showRemove = false }) => {
  const errors = validateDebt(debt);
  const hasErrors = errors.length > 0;

  const handleInputChange = (field: keyof Debt, value: string | number) => {
    onUpdate(debt.id, { [field]: value });
  };

  return (
    <div className={`debt-card ${hasErrors ? 'has-errors' : ''}`}>
      <div className="debt-card-header">
        <h3>Debt {debt.id.split('-')[1]}</h3>
        {showRemove && onRemove && (
          <button 
            className="remove-btn"
            onClick={() => onRemove(debt.id)}
            aria-label="Remove debt"
          >
            ×
          </button>
        )}
      </div>

      <div className="debt-card-body">
        <div className="input-group">
          <label htmlFor={`creditor-${debt.id}`}>Creditor Name</label>
          <input
            id={`creditor-${debt.id}`}
            type="text"
            value={debt.creditorName}
            onChange={(e) => handleInputChange('creditorName', e.target.value)}
            placeholder="e.g., Chase Credit Card"
          />
        </div>

        <div className="input-group">
          <label htmlFor={`balance-${debt.id}`}>Balance</label>
          <input
            id={`balance-${debt.id}`}
            type="number"
            min="0"
            step="0.01"
            value={debt.balance || ''}
            onChange={(e) => handleInputChange('balance', parseFloat(e.target.value) || 0)}
            placeholder="0.00"
          />
        </div>

        <div className="input-group">
          <label htmlFor={`rate-${debt.id}`}>Interest Rate (%)</label>
          <input
            id={`rate-${debt.id}`}
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={debt.interestRate || ''}
            onChange={(e) => handleInputChange('interestRate', parseFloat(e.target.value) || 0)}
            placeholder="0.00"
          />
        </div>

        <div className="input-group">
          <label htmlFor={`payment-${debt.id}`}>Minimum Payment</label>
          <input
            id={`payment-${debt.id}`}
            type="number"
            min="0"
            step="0.01"
            value={debt.minimumPayment || ''}
            onChange={(e) => handleInputChange('minimumPayment', parseFloat(e.target.value) || 0)}
            placeholder="0.00"
          />
        </div>
      </div>

      {hasErrors && (
        <div className="debt-card-errors">
          {errors.map((error, index) => (
            <div key={index} className="error-message">
              {error}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DebtCard;