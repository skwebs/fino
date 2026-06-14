import { TransactionRepository, TransactionFilters } from "@/repositories/transaction.repository";
import { startOfMonth, endOfMonth } from "date-fns";

export class TransactionService {
  private transactionRepo: TransactionRepository;

  constructor() {
    this.transactionRepo = new TransactionRepository();
  }

  async getMonthlyReport(userId: string, date: Date) {
    const start = startOfMonth(date);
    const end = endOfMonth(date);

    const results = await this.transactionRepo.findFiltered(userId, {
      startDate: start,
      endDate: end,
    });

    const expenses = results.transactions.filter(t => t.type === 'expense' || t.type === 'credit_card_expense');
    
    const totalMonthlyExpense = expenses.reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    const categoryBreakdown = expenses.reduce((acc, t) => {
      const catName = t.category?.name || 'Uncategorized';
      acc[catName] = (acc[catName] || 0) + parseFloat(t.amount);
      return acc;
    }, {} as Record<string, number>);

    const accountBreakdown = expenses.reduce((acc, t) => {
      const accName = t.sourceAccount?.name || 'Unknown';
      acc[accName] = (acc[accName] || 0) + parseFloat(t.amount);
      return acc;
    }, {} as Record<string, number>);

    return {
      totalMonthlyExpense,
      categoryBreakdown,
      accountBreakdown,
      transactions: results.transactions,
    };
  }

  async getCashFlowReport(userId: string, filters: TransactionFilters) {
    const results = await this.transactionRepo.findFiltered(userId, filters);

    const inflowTypes = ['income', 'borrow']; // Add 'received back' if distinct
    const outflowTypes = ['expense', 'lend', 'credit_card_payment', 'credit_card_expense'];

    let totalInflow = 0;
    let totalOutflow = 0;

    results.transactions.forEach(t => {
      const amount = parseFloat(t.amount);
      if (inflowTypes.includes(t.type)) totalInflow += amount;
      if (outflowTypes.includes(t.type)) totalOutflow += amount;
    });

    return {
      totalInflow,
      totalOutflow,
      netFlow: totalInflow - totalOutflow,
      count: results.totalCount,
    };
  }
}
