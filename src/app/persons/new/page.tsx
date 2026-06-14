import { PersonForm } from "@/components/PersonForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const USER_ID = "default-user-id";

export default async function NewPersonPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6 px-4 sm:px-6">
      <div>
        <Link
          href="/persons"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors min-h-11 px-2 -ml-2 rounded-lg hover:bg-slate-100/50"
        >
          <ArrowLeft size={16} />
          Back to Ledger
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Add Person
        </h1>
        <p className="text-slate-500">
          Track money given to or borrowed from this person.
        </p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm">
        <PersonForm userId={USER_ID} />
      </div>
    </div>
  );
}
