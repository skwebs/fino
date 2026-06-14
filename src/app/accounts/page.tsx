import { AccountService } from "@/services/account.service";
import AccountsPageClient from "./AccountsPageClient";

const USER_ID = "default-user-id";

export default async function AccountsPage() {
  const accountService = new AccountService();
  const accounts = await accountService.getAccounts(USER_ID);

  const bankAccounts = accounts.filter(a => a.bankAccount);
  const creditCards = accounts.filter(a => a.creditCard);
  const otherAccounts = accounts.filter(a => !a.bankAccount && !a.creditCard);

  return (
    <AccountsPageClient 
      bankAccounts={bankAccounts} 
      creditCards={creditCards} 
      otherAccounts={otherAccounts} 
    />
  );
}
