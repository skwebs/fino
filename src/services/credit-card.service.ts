import { TransactionRepository } from "@/repositories/transaction.repository";
import { CreditCard } from "@/types";
import { db } from "@/db/db";
import { creditCards, cardBillingCycles, accounts } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export class CreditCardService {
  private transactionRepo: TransactionRepository;

  constructor() {
    this.transactionRepo = new TransactionRepository();
  }

  getBillingCycleDates(billingDay: number, referenceDate: Date = new Date()) {
    const ref = new Date(referenceDate);
    const currentDay = ref.getDate();
    const currentMonth = ref.getMonth();
    const currentYear = ref.getFullYear();

    let lastStatementDate: Date;
    let nextStatementDate: Date;

    if (currentDay >= billingDay) {
      lastStatementDate = new Date(currentYear, currentMonth, billingDay);
      nextStatementDate = new Date(currentYear, currentMonth + 1, billingDay);
    } else {
      lastStatementDate = new Date(currentYear, currentMonth - 1, billingDay);
      nextStatementDate = new Date(currentYear, currentMonth, billingDay);
    }

    // Current billing cycle runs from day after lastStatementDate to nextStatementDate
    const currentCycleStart = new Date(lastStatementDate);
    currentCycleStart.setDate(currentCycleStart.getDate() + 1);
    const currentCycleEnd = new Date(nextStatementDate);

    // Previous billing cycle runs from day after previous statement date to lastStatementDate
    const prevStatementDate = new Date(lastStatementDate);
    prevStatementDate.setMonth(prevStatementDate.getMonth() - 1);
    const prevCycleStart = new Date(prevStatementDate);
    prevCycleStart.setDate(prevCycleStart.getDate() + 1);
    const prevCycleEnd = new Date(lastStatementDate);

    return {
      lastStatementDate,
      nextStatementDate,
      currentCycle: { start: currentCycleStart, end: currentCycleEnd },
      previousCycle: { start: prevCycleStart, end: prevCycleEnd }
    };
  }

  generateCycles(billingDay: number, startDate: Date, endDate: Date = new Date()) {
    const cycles: { start: Date; end: Date; statementDate: Date }[] = [];
    let current = new Date(startDate);
    current.setDate(billingDay);
    
    if (current > startDate) {
      current.setMonth(current.getMonth() - 1);
    }

    while (current <= endDate) {
      const cycleStart = new Date(current);
      cycleStart.setDate(cycleStart.getDate() + 1);
      
      const cycleEnd = new Date(current);
      cycleEnd.setMonth(cycleEnd.getMonth() + 1);
      
      const statementDate = new Date(cycleEnd);
      
      cycles.push({
        start: cycleStart,
        end: cycleEnd,
        statementDate,
      });
      
      current.setMonth(current.getMonth() + 1);
    }
    return cycles;
  }

  async syncBillingCycles(userId: string, cardAccountId: string) {
    const account = await db.query.accounts.findFirst({
      where: eq(accounts.id, cardAccountId),
      with: { creditCard: true }
    });
    if (!account || !account.creditCard) return [];

    const card = account.creditCard;
    const billingDay = card.billingDay;
    const gracePeriodDays = card.gracePeriodDays;

    const txsResult = await this.transactionRepo.findFiltered(userId, {
      accountId: cardAccountId
    });
    const txs = txsResult.transactions;

    let earliestDate = new Date(account.createdAt);
    for (const t of txs) {
      const tDate = new Date(t.date);
      if (tDate < earliestDate) {
        earliestDate = tDate;
      }
    }

    const generatedCycles = this.generateCycles(billingDay, earliestDate, new Date());
    const existingCycles = await db.select().from(cardBillingCycles).where(eq(cardBillingCycles.cardId, card.id));

    const syncedCycles = [];
    let runningOpeningBalance = 0;

    for (const gen of generatedCycles) {
      const existing = existingCycles.find(c => 
        new Date(c.cycleStartDate).toDateString() === gen.start.toDateString() &&
        new Date(c.cycleEndDate).toDateString() === gen.end.toDateString()
      );

      const cycleSpending = txs
        .filter(t => (t.type === 'credit_card_expense' || (t.type === 'expense' && t.sourceAccountId === cardAccountId)) && new Date(t.date) >= gen.start && new Date(t.date) <= gen.end)
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);

      const cyclePayments = txs
        .filter(t => t.type === 'credit_card_payment' && new Date(t.date) >= gen.start && new Date(t.date) <= gen.end)
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);

      const closingBalance = Math.max(0, runningOpeningBalance + cycleSpending - cyclePayments);
      
      let status: 'paid' | 'partially_paid' | 'unpaid' = 'unpaid';
      const totalDue = runningOpeningBalance + cycleSpending;
      if (closingBalance === 0 || cyclePayments >= totalDue) {
        status = 'paid';
      } else if (cyclePayments > 0) {
        status = 'partially_paid';
      }

      const dueDate = new Date(gen.statementDate);
      dueDate.setDate(dueDate.getDate() + gracePeriodDays);

      let cycleRecord;
      if (existing) {
        const [updated] = await db
          .update(cardBillingCycles)
          .set({
            openingBalance: runningOpeningBalance.toFixed(2),
            closingBalance: closingBalance.toFixed(2),
            status,
            statementDate: gen.statementDate,
            dueDate,
            updatedAt: new Date()
          })
          .where(eq(cardBillingCycles.id, existing.id))
          .returning();
        cycleRecord = updated;
      } else {
        const [inserted] = await db
          .insert(cardBillingCycles)
          .values({
            cardId: card.id,
            cycleStartDate: gen.start,
            cycleEndDate: gen.end,
            statementDate: gen.statementDate,
            dueDate,
            openingBalance: runningOpeningBalance.toFixed(2),
            closingBalance: closingBalance.toFixed(2),
            status
          })
          .returning();
        cycleRecord = inserted;
      }

      syncedCycles.push(cycleRecord);
      runningOpeningBalance = closingBalance;
    }

    return syncedCycles;
  }

  async calculateCardStats(userId: string, card: CreditCard) {
    const dates = this.getBillingCycleDates(card.billingDay);

    const transactions = await this.transactionRepo.findFiltered(userId, {
      accountId: card.accountId,
    });

    const currentCycleSpending = transactions.transactions
      .filter(t => (t.type === 'credit_card_expense' || (t.type === 'expense' && t.sourceAccountId === card.accountId)) && new Date(t.date) >= dates.currentCycle.start && new Date(t.date) <= dates.currentCycle.end)
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    // Calculate total outstanding as total expenses - total payments of all time
    const totalExpenses = transactions.transactions
      .filter(t => t.type === 'credit_card_expense' || (t.type === 'expense' && t.sourceAccountId === card.accountId))
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const totalPayments = transactions.transactions
      .filter(t => t.type === 'credit_card_payment')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const outstandingAmount = Math.max(0, totalExpenses - totalPayments);

    const limit = parseFloat(card.creditLimit);
    const utilization = limit > 0 ? (outstandingAmount / limit) * 100 : 0;

    // Latest statement and due dates
    const latestStatementDate = dates.lastStatementDate;
    const latestDueDate = new Date(latestStatementDate);
    latestDueDate.setDate(latestDueDate.getDate() + card.gracePeriodDays);

    // Days left calculations (normalized to midnight for accurate differences)
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    const cycleEnd = new Date(dates.currentCycle.end);
    const cycleEndStart = new Date(cycleEnd.getFullYear(), cycleEnd.getMonth(), cycleEnd.getDate());
    const cycleDaysLeft = Math.max(0, Math.ceil((cycleEndStart.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24)));

    const dueDateStart = new Date(latestDueDate.getFullYear(), latestDueDate.getMonth(), latestDueDate.getDate());
    const dueDaysLeft = Math.ceil((dueDateStart.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24));

    return {
      currentCycle: dates.currentCycle,
      currentCycleSpending,
      outstandingAmount,
      utilization,
      lastStatementDate: dates.lastStatementDate,
      nextStatementDate: dates.nextStatementDate,
      dueDate: latestDueDate,
      creditLimit: limit,
      cycleDaysLeft,
      dueDaysLeft,
    };
  }
}
