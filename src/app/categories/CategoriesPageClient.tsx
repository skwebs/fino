"use client";

import { CategoryRepository } from "@/repositories/category.repository";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, PieChart, Trash2 } from "lucide-react";
import { deleteCategoryAction } from "@/features/categories/actions";
import Link from "next/link";
import { useState } from "react";

import { CategoryWithSubcategories } from "@/types";

const USER_ID = "default-user-id";

export default function CategoriesPage({ categories }: { categories: CategoryWithSubcategories[] }) {
  const [loading, setLoading] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category? Subcategories will be affected.")) return;
    setLoading(id);
    await deleteCategoryAction(id, USER_ID);
    setLoading(null);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Categories</h1>
          <p className="text-slate-500">Organize your expenses and income.</p>
        </div>
        <Link href="/categories/new">
          <Button className="flex gap-2">
            <Plus size={18} />
            Add Category
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {categories.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white rounded-xl border border-dashed text-slate-500">
            No categories found.
          </div>
        ) : (
          categories.filter(c => !c.parentId).map(category => (
            <Card key={category.id} className="border-slate-200">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <PieChart size={18} className="text-slate-400" />
                  {category.name}
                </CardTitle>
                <button 
                  onClick={() => handleDelete(category.id)}
                  disabled={loading === category.id}
                  className="p-1 text-slate-400 hover:text-rose-600 transition-colors disabled:opacity-50"
                >
                  <Trash2 size={16} />
                </button>
              </CardHeader>
              <CardContent className="p-4">
                {category.subcategories && category.subcategories.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {category.subcategories.map((sub) => (
                      <div key={sub.id} className="flex items-center gap-1 px-3 py-1 bg-slate-100 text-slate-700 text-sm rounded-full group">
                        {sub.name}
                        <button 
                          onClick={() => handleDelete(sub.id)}
                          disabled={loading === sub.id}
                          className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-rose-600 transition-all"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No subcategories</p>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
