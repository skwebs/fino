import { CategoryRepository } from "@/repositories/category.repository";
import { CategoryForm } from "@/components/CategoryForm";

const USER_ID = "default-user-id";

export default async function NewCategoryPage() {
  const categoryRepo = new CategoryRepository();
  const categories = await categoryRepo.findAllByUserId(USER_ID);

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">New Category</h1>
        <p className="text-slate-500">Create a hierarchical category.</p>
      </div>

      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
        <CategoryForm categories={categories} userId={USER_ID} />
      </div>
    </div>
  );
}
