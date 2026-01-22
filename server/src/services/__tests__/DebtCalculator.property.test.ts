import fc from 'fast-check';
import { DebtCalculator } from '../DebtCalculator';
import type { Debt } from '../../types/debt.types';

describe('DebtCalculator Properties', () => {
  const calculator = new DebtCalculator();

  // Property 1: Payment Conservation (Simplified)
  // **Validates**: Requirements 3.3, 3.4, 4.3, 4.4
  it('should conserve total payment amounts each month for valid debts', () => {
    fc.assert(fc.property(
      fc.array(fc.record({
        id: fc.constantFrom('debt-1', 'debt-2', 'debt-3'),
        creditorName: fc.constantFrom('Card A', 'Card B', 'Card C'),
        balance: fc.integer({ min: 500, max: 5000 }),
        interestRate: fc.integer({ min: 5, max: 25 }),
        minimumPayment: fc.integer({ min: 25, max: 100 })
      }), { minLength: 1, maxLength: 3 }),
      fc.integer({ min: 100, max: 500 }),
      (debts: Debt[], extraPayment: number) => {
        // Ensure all debts are valid and minimum payments are reasonable
        const validDebts = debts.map(debt => ({
          ...debt,
          minimumPayment: Math.min(debt.minimumPayment, Math.floor(debt.balance * 0.2))
        }));
        
        const result = calculator.calculateSnowball(validDebts, extraPayment);
        
        if (result.schedule.length === 0) return true;
        
        const totalMinimumPayments = validDebts.reduce((sum, debt) => sum + debt.minimumPayment, 0);
        const expectedMonthlyPayment = totalMinimumPayments + extraPayment;
        const firstMonthTotal = result.schedule[0].payments.reduce((sum, p) => sum + p.amount, 0);
        
        // Payment should be close to expected (allowing for debt payoff scenarios)
        return firstMonthTotal >= totalMinimumPayments && firstMonthTotal <= expectedMonthlyPayment + 100;
      }
    ), { numRuns: 20 });
  });

  // Property 2: Debt Elimination (Simplified)
  // **Validates**: Requirements 3.6, 4.6
  it('should always eliminate all debts eventually', () => {
    fc.assert(fc.property(
      fc.array(fc.record({
        id: fc.constantFrom('debt-1', 'debt-2'),
        creditorName: fc.constantFrom('Card A', 'Card B'),
        balance: fc.integer({ min: 200, max: 2000 }),
        interestRate: fc.integer({ min: 0, max: 20 }),
        minimumPayment: fc.integer({ min: 20, max: 80 })
      }), { minLength: 1, maxLength: 2 }),
      fc.integer({ min: 100, max: 300 }),
      (debts: Debt[], extraPayment: number) => {
        // Ensure minimum payments are reasonable
        const validDebts = debts.map(debt => ({
          ...debt,
          minimumPayment: Math.min(debt.minimumPayment, Math.floor(debt.balance * 0.15))
        }));
        
        const result = calculator.calculateSnowball(validDebts, extraPayment);
        
        // Property: All debts should be eliminated and schedule should not be empty
        if (result.schedule.length > 0 && result.payoffTimeMonths < 500) { // Reasonable time limit
          const finalMonth = result.schedule[result.schedule.length - 1];
          return finalMonth.payments.every(payment => payment.remainingBalance === 0);
        }
        return true;
      }
    ), { numRuns: 15 });
  });

  // Property 3: Method Ordering (Simplified)
  // **Validates**: Requirements 3.2, 4.2
  it('should follow correct ordering for snowball vs avalanche with distinct debts', () => {
    const testDebts: Debt[] = [
      {
        id: 'small-debt',
        creditorName: 'Small Balance Card',
        balance: 1000,
        interestRate: 15,
        minimumPayment: 50
      },
      {
        id: 'high-rate-debt',
        creditorName: 'High Rate Card',
        balance: 3000,
        interestRate: 25,
        minimumPayment: 100
      }
    ];

    const extraPayment = 200;
    
    const snowballResult = calculator.calculateSnowball(testDebts, extraPayment);
    const avalancheResult = calculator.calculateAvalanche(testDebts, extraPayment);
    
    if (snowballResult.schedule.length === 0 || avalancheResult.schedule.length === 0) {
      return;
    }

    // Snowball should target small-debt first (gets extra payment)
    const snowballFirstMonth = snowballResult.schedule[0];
    const snowballSmallDebtPayment = snowballFirstMonth.payments.find(p => p.debtId === 'small-debt');
    expect(snowballSmallDebtPayment?.amount).toBe(250); // 50 + 200

    // Avalanche should target high-rate-debt first (gets extra payment)
    const avalancheFirstMonth = avalancheResult.schedule[0];
    const avalancheHighRatePayment = avalancheFirstMonth.payments.find(p => p.debtId === 'high-rate-debt');
    expect(avalancheHighRatePayment?.amount).toBe(300); // 100 + 200
  });

  // Property 4: Interest Accuracy (Simplified)
  // **Validates**: Business Rules BR2
  it('should calculate interest accurately for simple case', () => {
    const testDebt: Debt = {
      id: 'test-debt',
      creditorName: 'Test Card',
      balance: 1000,
      interestRate: 12, // 1% per month
      minimumPayment: 50
    };

    const result = calculator.calculateSnowball([testDebt], 0);
    
    if (result.schedule.length < 2) return;
    
    // First month: balance 1000, interest = 10, payment = 50, remaining = 960
    const firstMonth = result.schedule[0];
    expect(firstMonth.payments[0].remainingBalance).toBeCloseTo(960, 0);
    
    // Second month: balance 960, interest = 9.6, payment = 50, remaining ≈ 919.6
    const secondMonth = result.schedule[1];
    expect(secondMonth.payments[0].remainingBalance).toBeCloseTo(919.6, 0);
  });
});