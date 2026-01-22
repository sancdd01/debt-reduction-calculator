import { DebtCalculator } from '../DebtCalculator';
import { Debt } from '../../types/debt.types';

describe('DebtCalculator', () => {
  let calculator: DebtCalculator;

  beforeEach(() => {
    calculator = new DebtCalculator();
  });

  const mockDebts: Debt[] = [
    {
      id: 'debt-1',
      creditorName: 'Credit Card A',
      balance: 1000,
      interestRate: 18.5,
      minimumPayment: 50
    },
    {
      id: 'debt-2',
      creditorName: 'Credit Card B',
      balance: 2000,
      interestRate: 22.0,
      minimumPayment: 75
    }
  ];

  describe('calculateSnowball', () => {
    it('should target smallest balance first', () => {
      const result = calculator.calculateSnowball(mockDebts, 200);
      
      expect(result.schedule.length).toBeGreaterThan(0);
      expect(result.payoffTimeMonths).toBeGreaterThan(0);
      expect(result.totalInterestPaid).toBeGreaterThan(0);
      expect(result.totalAmountPaid).toBeGreaterThan(3000); // Original debt total
      
      // First month should allocate extra payment to smallest debt (debt-1)
      const firstMonth = result.schedule[0];
      const debt1Payment = firstMonth.payments.find(p => p.debtId === 'debt-1');
      const debt2Payment = firstMonth.payments.find(p => p.debtId === 'debt-2');
      
      expect(debt1Payment?.amount).toBe(250); // 50 minimum + 200 extra
      expect(debt2Payment?.amount).toBe(75);  // 75 minimum only
    });

    it('should eventually pay off all debts', () => {
      const result = calculator.calculateSnowball(mockDebts, 200);
      
      const finalMonth = result.schedule[result.schedule.length - 1];
      finalMonth.payments.forEach(payment => {
        expect(payment.remainingBalance).toBe(0);
      });
    });
  });

  describe('calculateAvalanche', () => {
    it('should target highest interest rate first', () => {
      const result = calculator.calculateAvalanche(mockDebts, 200);
      
      expect(result.schedule.length).toBeGreaterThan(0);
      expect(result.payoffTimeMonths).toBeGreaterThan(0);
      
      // First month should allocate extra payment to highest rate debt (debt-2)
      const firstMonth = result.schedule[0];
      const debt1Payment = firstMonth.payments.find(p => p.debtId === 'debt-1');
      const debt2Payment = firstMonth.payments.find(p => p.debtId === 'debt-2');
      
      expect(debt1Payment?.amount).toBe(50);  // 50 minimum only
      expect(debt2Payment?.amount).toBe(275); // 75 minimum + 200 extra
    });

    it('should save more on interest than snowball method', () => {
      const snowballResult = calculator.calculateSnowball(mockDebts, 200);
      const avalancheResult = calculator.calculateAvalanche(mockDebts, 200);
      
      expect(avalancheResult.totalInterestPaid).toBeLessThan(snowballResult.totalInterestPaid);
      expect(avalancheResult.payoffTimeMonths).toBeLessThanOrEqual(snowballResult.payoffTimeMonths);
    });
  });

  describe('edge cases', () => {
    it('should handle single debt', () => {
      const singleDebt: Debt[] = [{
        id: 'debt-1',
        creditorName: 'Only Debt',
        balance: 1000,
        interestRate: 15,
        minimumPayment: 100
      }];

      const result = calculator.calculateSnowball(singleDebt, 50);
      
      expect(result.schedule.length).toBeGreaterThan(0);
      expect(result.payoffTimeMonths).toBeGreaterThan(0);
      
      const finalMonth = result.schedule[result.schedule.length - 1];
      expect(finalMonth.payments[0].remainingBalance).toBe(0);
    });

    it('should handle zero extra payment', () => {
      const result = calculator.calculateSnowball(mockDebts, 0);
      
      expect(result.schedule.length).toBeGreaterThan(0);
      
      // Should only make minimum payments
      const firstMonth = result.schedule[0];
      const debt1Payment = firstMonth.payments.find(p => p.debtId === 'debt-1');
      const debt2Payment = firstMonth.payments.find(p => p.debtId === 'debt-2');
      
      expect(debt1Payment?.amount).toBe(50);
      expect(debt2Payment?.amount).toBe(75);
    });
  });
});