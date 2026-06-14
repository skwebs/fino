import { AccountService } from "@/services/account.service";
import { CreditCardService } from "@/services/credit-card.service";
import AccountsPageClient from "./AccountsPageClient";

const USER_ID = "default-user-id";

export default async function AccountsPage() {
  const accountService = new AccountService();
  const creditCardService = new CreditCardService();
  const accounts = await accountService.getAccounts(USER_ID);

  const bankAccounts = await Promise.all(
    accounts.filter(a => a.bankAccount).map(async (a) => {
      const balance = await accountService.calculateAccountBalance(USER_ID, a.id);
      return {
        ...a,
        currentBalance: balance,
      };
    })
  );
  
  const creditCards = await Promise.all(
    accounts.filter(a => a.creditCard).map(async (a) => {
      await creditCardService.syncBillingCycles(USER_ID, a.id);
      const stats = await creditCardService.calculateCardStats(USER_ID, a.creditCard!);
      return {
        ...a,
        stats
      };
    })
  );

  const otherAccounts = await Promise.all(
    accounts.filter(a => !a.bankAccount && !a.creditCard).map(async (a) => {
      const balance = await accountService.calculateAccountBalance(USER_ID, a.id);
      return {
        ...a,
        currentBalance: balance,
      };
    })
  );

  return (
    <AccountsPageClient 
      bankAccounts={bankAccounts} 
      creditCards={creditCards as any} 
      otherAccounts={otherAccounts} 
    />
  );
}
