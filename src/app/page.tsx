import { AccountService } from "@/services/account.service";
import { TransactionService } from "@/services/transaction.service";
import { CreditCardService } from "@/services/credit-card.service";
import { DashboardClient } from "@/components/DashboardClient";
import { startOfMonth, endOfMonth, differenceInDays } from "date-fns";

const USER_ID = "default-user-id";

export default async function DashboardPage() {
  const accountService = new AccountService();
  const transactionService = new TransactionService();
  const creditCardService = new CreditCardService();

  const accounts = await accountService.getAccounts(USER_ID);
  
  // Calculate Bank Accounts
  const bankAccountSummaries = await Promise.all(
    accounts
      .filter(a => a.bankAccount || a.type.name === "Cash")
      .map(async (a) => {
        const balance = await accountService.calculateAccountBalance(USER_ID, a.id);
        return {
          id: a.id,
          name: a.name,
          type: a.type.name,
          balance: balance,
          subtext: a.bankAccount 
            ? `${a.bankAccount.bankName} • ${a.bankAccount.accountNumber.slice(-4)}`
            : "Cash Wallet"
        };
      })
  );

  // Calculate Credit Cards
  const creditCardSummaries = await Promise.all(
    accounts
      .filter(a => a.creditCard)
      .map(async (a) => {
        await creditCardService.syncBillingCycles(USER_ID, a.id);
        const stats = await creditCardService.calculateCardStats(USER_ID, a.creditCard!);
        return {
          id: a.id,
          name: a.creditCard?.cardName || a.name,
          type: "Credit Card",
          balance: stats.outstandingAmount,
          subtext: `Ending in ${a.creditCard?.lastFourDigits} • Due in ${stats.dueDaysLeft} days`,
          stats: stats // Pass full stats
        };
      })
  );

  // Budget Calculations (Simplified: based on current month expenses)
  const now = new Date();
  const start = startOfMonth(now);
  const end = endOfMonth(now);
  const totalDays = differenceInDays(end, start) + 1;
  const daysLeft = Math.max(differenceInDays(end, now), 1);

  const monthReport = await transactionService.getMonthlyReport(USER_ID, now);
  const spent = monthReport.totalMonthlyExpense;
  const limit = 50000; // Hardcoded limit for now, could be fetched from user settings later
  const remaining = Math.max(limit - spent, 0);
  const dailySafeSpend = Math.round(remaining / daysLeft);

  return (
    <div className="min-h-screen bg-white">
      <DashboardClient 
        budget={{
          spent,
          limit,
          remaining,
          daysLeft,
          dailySafeSpend
        }}
        accounts={bankAccountSummaries}
        creditCards={creditCardSummaries}
      />
    </div>
  );
}
