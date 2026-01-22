import { Debt } from '../types/debt.types';

export const validateDebt = (debt: Partial<Debt>): string[] => {
  const errors: string[] = [];
  
  if (!debt.creditorName?.trim()) {
    errors.push('Creditor name is required');
  }
  
  if (!debt.balance || debt.balance <= 0) {
    errors.push('Balance must be greater than 0');
  }
  
  if (debt.interestRate === undefined || debt.interestRate < 0 || debt.interestRate > 100) {
    errors.push('Interest rate must be between 0% and 100%');
  }
  
  if (!debt.minimumPayment || debt.minimumPayment <= 0) {
    errors.push('Minimum payment must be greater than 0');
  }
  
  return errors;
};

export const validateFinancialInfo = (monthlyIncome: number, extraPayment: number): string[] => {
  const errors: string[] = [];
  
  if (monthlyIncome < 0) {
    errors.push('Monthly income cannot be negative');
  }
  
  if (extraPayment < 0) {
    errors.push('Extra payment cannot be negative');
  }
  
  return errors;
};