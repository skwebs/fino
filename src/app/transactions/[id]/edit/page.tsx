import { TransactionRepository } from "@/repositories/transaction.repository";
import { AccountRepository } from "@/repositories/account.repository";
import { CategoryRepository } from "@/repositories/category.repository";
import { PersonRepository } from "@/repositories/person.repository";
import { TagRepository } from "@/repositories/tag.repository";
import { TransactionForm } from "@/components/TransactionForm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const USER_ID = "default-user-id";

interface EditTransactionPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditTransactionPage({ params }: EditTransactionPageProps) {
  const { id } = await params;
  const transactionRepo = new TransactionRepository();
  const accountRepo = new AccountRepository();
  const categoryRepo = new CategoryRepository();
  const personRepo = new PersonRepository();
  const tagRepo = new TagRepository();

  const [transaction, accounts, categories, persons, tags] = await Promise.all([
    transactionRepo.findById(id, USER_ID),
    accountRepo.findAllByUserId(USER_ID),
    categoryRepo.findAllByUserId(USER_ID),
    personRepo.findAllByUserId(USER_ID),
    tagRepo.findAllByUserId(USER_ID),
  ]);

  if (!transaction) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 px-4 sm:px-6">
      <div>
        <Link
          href={`/transactions/${id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors min-h-11 px-2 -ml-2 rounded-lg hover:bg-slate-100/50"
        >
          <ArrowLeft size={16} />
          Back to Details
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Edit Transaction
        </h1>
        <p className="text-slate-500">Update transaction details.</p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm">
        <TransactionForm
          accounts={accounts}
          categories={categories}
          persons={persons}
          tags={tags}
          userId={USER_ID}
          initialData={transaction}
        />
      </div>
    </div>
  );
}
