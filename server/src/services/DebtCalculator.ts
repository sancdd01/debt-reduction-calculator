import { Debt, PaymentScheduleResponse, MonthlySchedule, PaymentEntry } from '../types/api.types';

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

    while (workingDebts.some(debt => debt.balance > 0)) {
      month++;
      const monthName = this.getMonthName(month);
      
      // Apply interest first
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

      // Safety check to prevent infinite loops
      if (month > 600) { // 50 years max
        break;
      }
    }

    return {
      schedule,
      totalInterestPaid,
      payoffTimeMonths: month,
      totalAmountPaid
    };
  }

  private processMonthlyPayments(debts: Debt[], extraPayment: number): PaymentEntry[] {
    const payments: PaymentEntry[] = [];
    let remainingExtra = extraPayment;

    // Process debts in order (already sorted by method)
    for (const debt of debts) {
      if (debt.balance <= 0) {
        payments.push({
          debtId: debt.id,
          amount: 0,
          remainingBalance: 0
        });
        continue;
      }

      // Start with minimum payment
      let paymentAmount = debt.minimumPayment;
      
      // Add any remaining extra payment to this debt
      if (remainingExtra > 0) {
        paymentAmount += remainingExtra;
        remainingExtra = 0; // Use all remaining extra payment
      }

      // Don't overpay - cap payment at remaining balance
      const actualPayment = Math.min(paymentAmount, debt.balance);
      debt.balance -= actualPayment;

      // If we overpaid (debt is fully paid), add the overpayment back to extra for next debt
      if (paymentAmount > actualPayment) {
        remainingExtra += (paymentAmount - actualPayment);
      }

      payments.push({
        debtId: debt.id,
        amount: actualPayment,
        remainingBalance: Math.max(0, debt.balance)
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