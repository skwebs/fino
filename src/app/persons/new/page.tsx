import { PersonForm } from "@/components/PersonForm";

const USER_ID = "default-user-id";

export default async function NewPersonPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Add Person</h1>
        <p className="text-slate-500">Track money given to or borrowed from this person.</p>
      </div>

      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
        <PersonForm userId={USER_ID} />
      </div>
    </div>
  );
}
