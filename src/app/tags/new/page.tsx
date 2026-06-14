import { TagForm } from "@/components/TagForm";

const USER_ID = "default-user-id";

export default async function NewTagPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">New Tag</h1>
        <p className="text-slate-500">Create a tag for transaction metadata.</p>
      </div>

      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
        <TagForm userId={USER_ID} />
      </div>
    </div>
  );
}
