export interface Debt {
  id: string;
  creditorName: string;
  balance: number;
  interestRate: number; // Annual percentage
  minimumPayment: number;
}

export interface FinancialInfo {
  monthlyIncome: number;
  extraPayment: number;
}

export type CalculationMethod = 'snowball' | 'avalanche';