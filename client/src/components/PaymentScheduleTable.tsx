import React from 'react';
import { PaymentScheduleResponse } from '../types/api.types';
import { Debt } from '../types/debt.types';
import { formatCurrency } from '../utils/formatCurrency';
import './PaymentScheduleTable.css';

interface PaymentScheduleTableProps {
  results: PaymentScheduleResponse;
  debts: Debt[];
}

const PaymentScheduleTable: React.FC<PaymentScheduleTableProps> = ({ results, debts }) => {
  const { schedule, totalInterestPaid, payoffTimeMonths, totalAmountPaid } = results;

  return (
    <div className="payment-schedule-container">
      <div className="schedule-summary">
        <div className="summary-item">
          <span className="summary-label">Payoff Time:</span>
          <span className="summary-value">{payoffTimeMonths} months</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Total Interest Paid:</span>
          <span className="summary-value">{formatCurrency(totalInterestPaid)}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Total Amount Paid:</span>
          <span className="summary-value">{formatCurrency(totalAmountPaid)}</span>
        </div>
      </div>

      <div className="table-container">
        <table className="payment-schedule-table">
          <thead>
            <tr>
              <th>Month</th>
              {debts.map(debt => (
                <th key={debt.id}>{debt.creditorName || `Debt ${debt.id.split('-')[1]}`}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {schedule.map((monthData, index) => (
              <tr key={index}>
                <td className="month-cell">{monthData.month}</td>
                {debts.map(debt => {
                  const payment = monthData.payments.find(p => p.debtId === debt.id);
                  const amount = payment?.amount || 0;
                  const remainingBalance = payment?.remainingBalance || 0;
                  
                  return (
                    <td key={debt.id} className={`payment-cell ${amount === 0 ? 'paid-off' : ''}`}>
                      <div className="payment-amount">
                        {amount > 0 ? formatCurrency(amount) : '—'}
                      </div>
                      {remainingBalance > 0 && (
                        <div className="remaining-balance">
                          Balance: {formatCurrency(remainingBalance)}
                        </div>
                      )}
                      {remainingBalance === 0 && amount === 0 && (
                        <div className="paid-off-indicator">PAID OFF</div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PaymentScheduleTable;