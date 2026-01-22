import { Debt, CalculationMethod } from './debt.types';

export interface CalculationRequest {
  debts: Debt[];
  monthlyIncome: number;
  extraPayment: number;
  method: CalculationMethod;
}

export interface PaymentEntry {
  debtId: string;
  amount: number;
  remainingBalance: number;
}

export interface MonthlySchedule {
  month: string; // "Jan 2026"
  payments: PaymentEntry[];
}

export interface PaymentScheduleResponse {
  schedule: MonthlySchedule[];
  totalInterestPaid: number;
  payoffTimeMonths: number;
  totalAmountPaid: number;
}

export interface ApiError {
  error: true;
  message: string;
  field?: string;
  code: string;
}