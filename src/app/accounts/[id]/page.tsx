import { AccountRepository } from "@/repositories/account.repository";
import { TransactionRepository } from "@/repositories/transaction.repository";
import { CreditCardService } from "@/services/credit-card.service";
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

  const account = await accountRepo.findById(id, USER_ID);

  if (!account) {
    notFound();
  }

  const transactionsResult = await transactionRepo.findFiltered(USER_ID, { accountId: id });
  
  let cardStats = null;
  if (account.creditCard) {
    cardStats = await creditCardService.calculateCardStats(USER_ID, account.creditCard);
  }

  return (
    <AccountDetailsClient 
      account={account} 
      transactions={transactionsResult.transactions}
      totalCount={transactionsResult.totalCount}
      sumAmount={transactionsResult.sumAmount}
      cardStats={cardStats}
    />
  );
}
