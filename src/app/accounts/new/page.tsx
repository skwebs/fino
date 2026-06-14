import { AccountRepository } from "@/repositories/account.repository";
import { AccountForm } from "@/components/AccountForm";

const USER_ID = "default-user-id";

export default async function NewAccountPage() {
  const accountRepo = new AccountRepository();
  const accountTypes = await accountRepo.getAccountTypes();

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Add New Account</h1>
        <p className="text-slate-500">Link a new bank account or credit card.</p>
      </div>

      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
        <AccountForm 
          accountTypes={accountTypes}
          userId={USER_ID}
        />
      </div>
    </div>
  );
}
