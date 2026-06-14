import { TransactionRepository } from "@/repositories/transaction.repository";
import { AccountService } from "@/services/account.service";
import { CreditCardService } from "@/services/credit-card.service";
import { db } from "@/db/db";
import { cardBillingCycles } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import TransactionsPageClient from "./TransactionsPageClient";

const USER_ID = "default-user-id";

interface TransactionsPageProps {
  searchParams: Promise<{
    account?: string;
    cycle?: string;
  }>;
}

export default async function TransactionsPage({ searchParams }: TransactionsPageProps) {
  const transactionRepo = new TransactionRepository();
  const accountService = new AccountService();
  const creditCardService = new CreditCardService();

  const { account: accountId, cycle } = await searchParams;

  if (accountId) {
    const account = await accountService.getAccountById(accountId, USER_ID);
    
    if (account) {
      if (account.creditCard) {
        // Sync the billing cycles to make sure we have the latest data
        await creditCardService.syncBillingCycles(USER_ID, accountId);
        
        // Fetch cycles sorted by end date desc
        const cycles = await db
          .select()
          .from(cardBillingCycles)
          .where(eq(cardBillingCycles.cardId, account.creditCard.id))
          .orderBy(desc(cardBillingCycles.cycleEndDate));

        const today = new Date();
        let selectedCycle = null;

        if (cycle === "current" || !cycle) {
          // Find cycle that contains today
          selectedCycle = cycles.find((c) => {
            const start = new Date(c.cycleStartDate);
            const end = new Date(c.cycleEndDate);
            return today >= start && today <= end;
          });
          // Fallback to latest cycle
          if (!selectedCycle && cycles.length > 0) {
            selectedCycle = cycles[0];
          }
        } else {
          // Find cycle by UUID
          selectedCycle = cycles.find((c) => c.id === cycle);
          // Fallback if UUID not found
          if (!selectedCycle && cycles.length > 0) {
            selectedCycle = cycles.find((c) => {
              const start = new Date(c.cycleStartDate);
              const end = new Date(c.cycleEndDate);
              return today >= start && today <= end;
            }) || cycles[0];
          }
        }

        const startDate = selectedCycle ? new Date(selectedCycle.cycleStartDate) : undefined;
        const endDate = selectedCycle ? new Date(selectedCycle.cycleEndDate) : undefined;

        const result = await transactionRepo.findFiltered(USER_ID, {
          accountId,
          startDate,
          endDate,
        });

        return (
          <TransactionsPageClient
            transactions={result.transactions}
            totalCount={result.totalCount}
            sumAmount={result.sumAmount}
            account={account as any}
            cycles={cycles as any}
            selectedCycleId={selectedCycle?.id || null}
          />
        );
      } else {
        // Bank Account or other account (no date cycle filters)
        const result = await transactionRepo.findFiltered(USER_ID, { accountId });
        return (
          <TransactionsPageClient
            transactions={result.transactions}
            totalCount={result.totalCount}
            sumAmount={result.sumAmount}
            account={account as any}
            cycles={[]}
            selectedCycleId={null}
          />
        );
      }
    }
  }

  // Fallback: No filter
  const result = await transactionRepo.findFiltered(USER_ID, {});
  return (
    <TransactionsPageClient
      transactions={result.transactions}
      totalCount={result.totalCount}
      sumAmount={result.sumAmount}
      account={null}
      cycles={[]}
      selectedCycleId={null}
    />
  );
}
