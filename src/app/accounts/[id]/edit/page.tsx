import { AccountRepository } from "@/repositories/account.repository";
import { AccountForm } from "@/components/AccountForm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const USER_ID = "default-user-id";

interface EditAccountPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditAccountPage({
  params,
}: EditAccountPageProps) {
  const { id } = await params;
  const accountRepo = new AccountRepository();

  const [account, accountTypes] = await Promise.all([
    accountRepo.findById(id, USER_ID),
    accountRepo.getAccountTypes(),
  ]);

  if (!account) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 px-4 sm:px-6">
      <div>
        <Link
          href={`/accounts/${id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors min-h-11 px-2 -ml-2 rounded-lg hover:bg-slate-100/50"
        >
          <ArrowLeft size={16} />
          Back to Details
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Edit Account
        </h1>
        <p className="text-slate-500">Update your account or card details.</p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm">
        <AccountForm
          accountTypes={accountTypes}
          userId={USER_ID}
          initialData={account}
        />
      </div>
    </div>
  );
}
