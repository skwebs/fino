import { AccountRepository } from "@/repositories/account.repository";
import { TransactionRepository } from "@/repositories/transaction.repository";

export class AccountService {
  private accountRepo: AccountRepository;
  private transactionRepo: TransactionRepository;

  constructor() {
    this.accountRepo = new AccountRepository();
    this.transactionRepo = new TransactionRepository();
  }

  async getAccounts(userId: string) {
    return await this.accountRepo.findAllByUserId(userId);
  }

  async getAccountById(id: string, userId: string) {
    return await this.accountRepo.findById(id, userId);
  }

  calculateUsableBalance(currentBalance: number, mab: number) {
    return currentBalance - mab;
  }

  async calculateAccountBalance(userId: string, accountId: string): Promise<number> {
    const result = await this.transactionRepo.findFiltered(userId, { accountId });
    
    const inflows = result.transactions
      .filter(t => t.destinationAccountId === accountId)
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
    const outflows = result.transactions
      .filter(t => t.sourceAccountId === accountId)
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
    return inflows - outflows;
  }
}

