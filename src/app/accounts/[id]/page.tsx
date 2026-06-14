import { AccountRepository } from "@/repositories/account.repository";
import { TransactionRepository } from "@/repositories/transaction.repository";
import { CreditCardService } from "@/services/credit-card.service";
import { AccountService } from "@/services/account.service";
import { notFound } from "next/navigation";
import AccountDetailsClient from "./AccountDetailsClient";

const USER_ID = "default-user-id";

interface AccountDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function AccountDetailPage({ params }: AccountDetailPageProps) {
  const { id } = await params;
  const accountRepo = new AccountRepository();
  const transactionRepo = new TransactionRepository();
  const creditCardService = new CreditCardService();

  const accountService = new AccountService();
  let account = await accountRepo.findById(id, USER_ID);

  if (!account) {
    notFound();
  }

  const transactionsResult = await transactionRepo.findFiltered(USER_ID, { accountId: id });
  
  let cardStats = null;
  if (account.creditCard) {
    await creditCardService.syncBillingCycles(USER_ID, id);
    account = await accountRepo.findById(id, USER_ID) || account;
    cardStats = await creditCardService.calculateCardStats(USER_ID, account.creditCard!);
  }

  const balance = await accountService.calculateAccountBalance(USER_ID, id);
  const accountWithBalance = {
    ...account,
    currentBalance: balance,
  };

  return (
    <AccountDetailsClient 
      account={accountWithBalance as any} 
      transactions={transactionsResult.transactions}
      totalCount={transactionsResult.totalCount}
      sumAmount={transactionsResult.sumAmount}
      cardStats={cardStats}
    />
  );
}
