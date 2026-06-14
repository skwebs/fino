import { CategoryRepository } from "@/repositories/category.repository";
import { CategoryForm } from "@/components/CategoryForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const USER_ID = "default-user-id";

export default async function NewCategoryPage() {
  const categoryRepo = new CategoryRepository();
  const categories = await categoryRepo.findAllByUserId(USER_ID);

  return (
    <div className="max-w-2xl mx-auto space-y-6 px-4 sm:px-6">
      <div>
        <Link
          href="/categories"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors min-h-11 px-2 -ml-2 rounded-lg hover:bg-slate-100/50"
        >
          <ArrowLeft size={16} />
          Back to Categories
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          New Category
        </h1>
        <p className="text-slate-500">Create a hierarchical category.</p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm">
        <CategoryForm categories={categories} userId={USER_ID} />
      </div>
    </div>
  );
}
