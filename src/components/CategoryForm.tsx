"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { categorySchema } from "@/validators";
import { Button } from "@/components/ui/button";
import { createCategoryAction } from "@/features/categories/actions";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Category } from "@/types";
import { z } from "zod";

type CategoryFormValues = z.input<typeof categorySchema>;

export function CategoryForm({ categories, userId }: { categories: Category[], userId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
  });

  const onSubmit = async (data: CategoryFormValues) => {
    setLoading(true);
    const result = await createCategoryAction(userId, data);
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
          {categories.filter(c => !c.parentId).map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <Button type="submit" disabled={loading} className="w-full py-6">
        {loading ? "Saving..." : "Create Category"}
      </Button>
    </form>
  );
}
