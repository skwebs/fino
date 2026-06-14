import { AccountRepository } from "@/repositories/account.repository";
import { CategoryRepository } from "@/repositories/category.repository";
import { PersonRepository } from "@/repositories/person.repository";
import { TagRepository } from "@/repositories/tag.repository";
import { TransactionForm } from "@/components/TransactionForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const USER_ID = "default-user-id";

interface NewTransactionPageProps {
  searchParams: Promise<{
    account?: string;
  }>;
}

export default async function NewTransactionPage({ searchParams }: NewTransactionPageProps) {
  const { account } = await searchParams;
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
    <div className="max-w-4xl mx-auto space-y-6 px-4 sm:px-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors min-h-11 px-2 -ml-2 rounded-lg hover:bg-slate-100/50"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          New Transaction
        </h1>
        <p className="text-slate-500">Record a financial movement.</p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm">
        <TransactionForm
          accounts={accounts}
          categories={categories}
          persons={persons}
          tags={tags}
          userId={USER_ID}
          preselectedAccountId={account}
        />
      </div>
    </div>
  );
}
