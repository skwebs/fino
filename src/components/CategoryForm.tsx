"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { categorySchema } from "@/validators";
import { Button } from "@/components/ui/button";
import { createCategoryAction, updateCategoryAction } from "@/features/categories/actions";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Category } from "@/types";
import { z } from "zod";

type CategoryFormValues = z.input<typeof categorySchema>;

export function CategoryForm({ 
  categories, 
  userId,
  initialData
}: { 
  categories: Category[], 
  userId: string,
  initialData?: Category
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: initialData ? {
      name: initialData.name,
      parentId: initialData.parentId || "",
    } : undefined
  });

  const handleCancel = () => {
    if (isDirty) {
      if (!confirm("You have unsaved changes. Are you sure you want to discard them?")) {
        return;
      }
    }
    router.back();
  };

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const onSubmit = async (data: CategoryFormValues) => {
    setLoading(true);
    const result = initialData 
      ? await updateCategoryAction(initialData.id, userId, data)
      : await createCategoryAction(userId, data);
    setLoading(false);
    
    if (result.success) {
      router.push("/categories");
    } else {
      alert("Error: " + result.error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium">Category Name</label>
        <input 
          {...register("name")} 
          placeholder="e.g., Food, Travel, Salary"
          className="w-full p-2 rounded-md border border-slate-200 bg-white"
        />
        {errors.name && <p className="text-xs text-rose-500">{errors.name.message as string}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Parent Category (Optional)</label>
        <select 
          {...register("parentId")} 
          className="w-full p-2 rounded-md border border-slate-200 bg-white"
        >
          <option value="">None (Top Level)</option>
          {categories.filter(c => !c.parentId && c.id !== initialData?.id).map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-100">
        <Button
          type="button"
          variant="outline"
          onClick={handleCancel}
          className="w-full sm:w-auto min-h-11"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto min-h-11 px-6"
        >
          {loading ? "Saving..." : initialData ? "Save Changes" : "Create Category"}
        </Button>
      </div>
    </form>
  );
}
