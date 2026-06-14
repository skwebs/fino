import { TransactionRepository } from "@/repositories/transaction.repository";
import { startOfMonth, endOfMonth, eachMonthOfInterval, format, subMonths } from "date-fns";

export class CreditCardService {
  private transactionRepo: TransactionRepository;

  constructor() {
    this.transactionRepo = new TransactionRepository();
  }

  getBillingCycle(billingDay: number, referenceDate: Date = new Date()) {
    let start: Date;
    let end: Date;

    const currentDay = referenceDate.getDate();
    const currentMonth = referenceDate.getMonth();
    const currentYear = referenceDate.getFullYear();

    if (currentDay >= billingDay) {
      // We are in the cycle that started this month
      start = new Date(currentYear, currentMonth, billingDay);
      end = new Date(currentYear, currentMonth + 1, billingDay - 1);
    } else {
      // We are in the cycle that started last month
      start = new Date(currentYear, currentMonth - 1, billingDay);
      end = new Date(currentYear, currentMonth, billingDay - 1);
    }

    return { start, end };
  }

  getPreviousBillingCycle(billingDay: number, referenceDate: Date = new Date()) {
    const { start } = this.getBillingCycle(billingDay, referenceDate);
    const prevDate = new Date(start);
    prevDate.setDate(prevDate.getDate() - 1);
    return this.getBillingCycle(billingDay, prevDate);
  }

  async calculateCardStats(userId: string, card: any) {
    const { start: currentStart, end: currentEnd } = this.getBillingCycle(card.billingDay);
    const { start: prevStart, end: prevEnd } = this.getPreviousBillingCycle(card.billingDay);

    const transactions = await this.transactionRepo.findFiltered(userId, {
      accountId: card.accountId,
    });

    const currentCycleSpending = transactions.transactions
      .filter(t => t.type === 'credit_card_expense' && t.date >= currentStart && t.date <= currentEnd)
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const prevCycleSpending = transactions.transactions
      .filter(t => t.type === 'credit_card_expense' && t.date >= prevStart && t.date <= prevEnd)
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const paidAgainstPrevBill = transactions.transactions
      .filter(t => t.type === 'credit_card_payment' && t.date >= currentStart && t.date <= currentEnd)
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const outstandingAmount = prevCycleSpending - paidAgainstPrevBill;

    return {
      currentCycle: { start: currentStart, end: currentEnd },
      currentCycleSpending,
      previousCycleSpending: prevCycleSpending,
      paidAmountAgainstPrevBill: paidAgainstPrevBill,
      outstandingAmount: Math.max(0, outstandingAmount),
      upcomingBillAmount: currentCycleSpending,
    };
  }
}
