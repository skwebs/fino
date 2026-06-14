import { AccountRepository } from "@/repositories/account.repository";
import { CategoryRepository } from "@/repositories/category.repository";
import { PersonRepository } from "@/repositories/person.repository";
import { TagRepository } from "@/repositories/tag.repository";
import { TransactionForm } from "@/components/TransactionForm";

const USER_ID = "default-user-id";

export default async function NewTransactionPage() {
  const accountRepo = new AccountRepository();
  const categoryRepo = new CategoryRepository();
  const personRepo = new PersonRepository();
  const tagRepo = new TagRepository();

  const [accounts, categories, persons, tags] = await Promise.all([
    accountRepo.findAllByUserId(USER_ID),
    categoryRepo.findAllByUserId(USER_ID),
    personRepo.findAllByUserId(USER_ID),
    tagRepo.findAllByUserId(USER_ID),
  ]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">New Transaction</h1>
        <p className="text-slate-500">Record a financial movement.</p>
      </div>

      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
        <TransactionForm 
          accounts={accounts}
          categories={categories}
          persons={persons}
          tags={tags}
          userId={USER_ID}
        />
      </div>
    </div>
  );
}
