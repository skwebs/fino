import 'dotenv/config';
import { AccountRepository } from "./src/repositories/account.repository";
import { TransactionRepository } from "./src/repositories/transaction.repository";
import { PersonRepository } from "./src/repositories/person.repository";
import { CategoryRepository } from "./src/repositories/category.repository";
import { CreditCardService } from "./src/services/credit-card.service";
import { PersonService } from "./src/services/person.service";

const USER_ID = "test-user-" + Date.now();

async function runVerification() {
  console.log("🚀 Starting System Verification...");
  
  const accountRepo = new AccountRepository();
  const transactionRepo = new TransactionRepository();
  const personRepo = new PersonRepository();
  const categoryRepo = new CategoryRepository();
  const ccService = new CreditCardService();
  const personService = new PersonService();

  try {
    // 1. Get Account Types
    const types = await accountRepo.getAccountTypes();
    console.log("✅ Database Connection: OK");
    console.log(`✅ Account Types Found: ${types.length}`);

    const bankType = types.find(t => t.name === 'Bank');
    const personType = types.find(t => t.name === 'Person');

    // 2. Create a Person
    const person = await personRepo.create({
      userId: USER_ID,
      name: "Verification Test Person",
    });
    console.log("✅ Person Creation: OK");

    // 3. Create a Bank Account
    const account = await accountRepo.create({
      userId: USER_ID,
      name: "Test Bank Account",
      typeId: bankType!.id,
    });
    await accountRepo.createBankAccount({
      accountId: account.id,
      bankName: "Test Bank",
      accountNumber: "123456789",
      minAverageBalance: "5000",
    });
    console.log("✅ Account Creation: OK");

    // 4. Record a Lending Transaction
    await transactionRepo.create({
      userId: USER_ID,
      type: 'lend',
      sourceAccountId: account.id,
      personId: person.id,
      amount: "1000",
      date: new Date(),
      description: "Lending for verification",
    });
    console.log("✅ Transaction Creation (Lend): OK");

    // 5. Verify Person Balance
    const balance = await personService.calculateOutstandingBalance(USER_ID, person.id);
    console.log(`✅ Person Ledger Logic: OK (Receivable: ${balance.receivable})`);
    
    if (balance.receivable !== 1000) {
      throw new Error(`Balance mismatch! Expected 1000, got ${balance.receivable}`);
    }

    console.log("\n✨ Verification Completed Successfully!");
  } catch (error) {
    console.error("\n❌ Verification Failed!");
    console.error(error);
    process.exit(1);
  }
}

runVerification();
