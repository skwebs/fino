import { AccountRepository } from "@/repositories/account.repository";

export class AccountService {
  private accountRepo: AccountRepository;

  constructor() {
    this.accountRepo = new AccountRepository();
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
}
