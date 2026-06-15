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
    <div className="max-w-4xl mx-auto space-y-2 sm:space-y-6 px-3 sm:px-6 py-1 sm:py-8">
      <div className="flex items-center justify-between py-1.5 sm:block sm:space-y-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors min-h-10 pr-2 rounded-lg hover:bg-slate-100/50"
        >
          <ArrowLeft size={18} strokeWidth={2.5} />
          <span>Back</span>
          <span className="hidden sm:inline"> to Dashboard</span>
        </Link>

        <div className="text-right sm:text-left">
          <h1 className="text-[17px] sm:text-3xl font-bold tracking-tight text-slate-900 leading-none">
            New Transaction
          </h1>
          <p className="hidden sm:block text-slate-500 text-sm">Record a financial movement.</p>
        </div>
      </div>

      <div className="bg-white p-0 sm:p-8 rounded-none sm:rounded-xl border-0 sm:border border-slate-200 shadow-none sm:shadow-sm">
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
