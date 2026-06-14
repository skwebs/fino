import { TransactionRepository } from "@/repositories/transaction.repository";
import { PersonRepository } from "@/repositories/person.repository";

export class PersonService {
  private transactionRepo: TransactionRepository;

  constructor() {
    this.transactionRepo = new TransactionRepository();
  }

  getPersonRepository() {
    return new PersonRepository();
  }

  async calculateOutstandingBalance(userId: string, personId: string) {
    const transactions = await this.transactionRepo.findFiltered(userId, {
      personId: personId,
    });

    let given = 0;
    let receivedBack = 0;
    let borrowed = 0;
    let returned = 0;

    transactions.transactions.forEach(t => {
      const amount = parseFloat(t.amount);
      if (t.type === 'lend') given += amount;
      if (t.type === 'income' && t.personId === personId) receivedBack += amount; // Simplified assumption
      if (t.type === 'borrow') borrowed += amount;
      if (t.type === 'expense' && t.personId === personId) returned += amount; // Simplified assumption
    });

    // More precise logic based on source/dest if needed, but the requirement examples are:
    // Given = 10000, Received Back = 4000 => Outstanding Receivable = 6000
    // Borrowed = 5000, Returned = 2000 => Outstanding Payable = 3000

    const receivable = given - receivedBack;
    const payable = borrowed - returned;

    return {
      receivable: Math.max(0, receivable),
      payable: Math.max(0, payable),
      net: receivable - payable,
    };
  }
}
