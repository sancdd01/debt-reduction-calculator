import { Debt } from '../types/debt.types';
import { PaymentScheduleResponse, MonthlySchedule, PaymentEntry } from '../types/api.types';

export class DebtCalculator {
  calculateSnowball(debts: Debt[], extraPayment: number): PaymentScheduleResponse {
    const sortedDebts = this.sortDebtsByBalance([...debts]);
    return this.simulatePayments(sortedDebts, extraPayment);
  }

  calculateAvalanche(debts: Debt[], extraPayment: number): PaymentScheduleResponse {
    const sortedDebts = this.sortDebtsByInterestRate([...debts]);
    return this.simulatePayments(sortedDebts, extraPayment);
  }

  private sortDebtsByBalance(debts: Debt[]): Debt[] {
    return debts.sort((a, b) => a.balance - b.balance);
  }

  private sortDebtsByInterestRate(debts: Debt[]): Debt[] {
    return debts.sort((a, b) => b.interestRate - a.interestRate);
  }

  private simulatePayments(debts: Debt[], extraPayment: number): PaymentScheduleResponse {
    const schedule: MonthlySchedule[] = [];
    const workingDebts = debts.map(debt => ({ ...debt }));
    let month = 0;
    let totalInterestPaid = 0;
    let totalAmountPaid = 0;

    // Safety check to prevent infinite loops
    const maxMonths = 600; // 50 years max

    while (workingDebts.some(debt => debt.balance > 0.01) && month < maxMonths) {
      month++;
      const monthName = this.getMonthName(month);
      
      // Apply interest to all debts with remaining balance
      workingDebts.forEach(debt => {
        if (debt.balance > 0) {
          const monthlyInterest = debt.balance * (debt.interestRate / 12 / 100);
          debt.balance += monthlyInterest;
          totalInterestPaid += monthlyInterest;
        }
      });

      // Process payments
      const monthlyPayments = this.processMonthlyPayments(workingDebts, extraPayment);
      
      schedule.push({
        month: monthName,
        payments: monthlyPayments
      });

      totalAmountPaid += monthlyPayments.reduce((sum, p) => sum + p.amount, 0);
    }

    return {
      schedule,
      totalInterestPaid: Math.round(totalInterestPaid * 100) / 100,
      payoffTimeMonths: month,
      totalAmountPaid: Math.round(totalAmountPaid * 100) / 100
    };
  }

  private processMonthlyPayments(debts: Debt[], extraPayment: number): PaymentEntry[] {
    const payments: PaymentEntry[] = [];
    let remainingExtra = extraPayment;

    // Find target debt (first with balance > 0)
    const targetDebt = debts.find(debt => debt.balance > 0.01);
    
    for (const debt of debts) {
      if (debt.balance <= 0.01) {
        payments.push({
          debtId: debt.id,
          amount: 0,
          remainingBalance: 0
        });
        continue;
      }

      let paymentAmount = debt.minimumPayment;
      
      // Add extra payment to target debt
      if (debt.id === targetDebt?.id) {
        paymentAmount += remainingExtra;
        remainingExtra = 0;
      }

      // Don't overpay
      const actualPayment = Math.min(paymentAmount, debt.balance);
      debt.balance -= actualPayment;

      // If debt is paid off and we had extra payment allocated, roll it over
      if (debt.balance <= 0.01 && paymentAmount > actualPayment) {
        remainingExtra += (paymentAmount - actualPayment);
        debt.balance = 0; // Clean up small amounts
      }

      payments.push({
        debtId: debt.id,
        amount: Math.round(actualPayment * 100) / 100,
        remainingBalance: Math.max(0, Math.round(debt.balance * 100) / 100)
      });
    }

    return payments;
  }

  private getMonthName(monthNumber: number): string {
    const startDate = new Date();
    const targetDate = new Date(startDate.getFullYear(), startDate.getMonth() + monthNumber - 1);
    return targetDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }
}