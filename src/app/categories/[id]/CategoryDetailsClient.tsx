"use client";

import { formatCurrency } from "@/lib/utils";
import {
  PieChart,
  Pencil,
  Trash2,
  ArrowLeft,
  IndianRupee,
  Activity,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { deleteCategoryAction } from "@/features/categories/actions";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TransactionList } from "@/components/TransactionList";
import { CategoryWithSubcategories, TransactionWithDetails } from "@/types";

const USER_ID = "default-user-id";

export default function CategoryDetailsClient({
  category,
  transactions,
  totalCount,
  sumAmount,
}: {
  category: CategoryWithSubcategories;
  transactions: TransactionWithDetails[];
  totalCount: number;
  sumAmount: number;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    const res = await deleteCategoryAction(category.id, USER_ID);
    setLoading(false);
    if (res?.success) {
      router.push("/categories");
      router.refresh();
    } else {
      alert("Failed to delete category");
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-24 px-4 sm:px-6">
      {/* Back button and main header */}
      <div className="flex flex-col gap-4">
        <div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors min-h-11 px-2 -ml-2 rounded-lg hover:bg-slate-100/50"
          >
            <ArrowLeft size={16} />
            Back to Categories
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600 shrink-0 shadow-sm border border-slate-200/60">
              <PieChart size={24} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {category.name}
              </h1>
              <p className="text-sm text-slate-500 flex items-center gap-2 mt-0.5">
                <span className="font-semibold text-slate-700">Category</span>
                {category.parentId && (
                  <>
                    <span className="text-slate-300">•</span>
                    <span>Subcategory</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href={`/categories/${category.id}/edit`}>
              <Button
                variant="outline"
                className="flex gap-2 min-h-11 min-w-25"
              >
                <Pencil size={16} />
                Edit
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={() => setShowDeleteConfirm(true)}
              disabled={loading}
              className="flex gap-2 border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 min-h-11 min-w-25"
            >
              <Trash2 size={16} />
              Delete
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards Section */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Amount
            </p>
            <h3 className="text-2xl font-bold text-slate-900 mt-2">
              {formatCurrency(sumAmount)}
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-4">
            Sum of all transactions in this category
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Transactions Count
            </p>
            <h3 className="text-2xl font-bold text-slate-900 mt-2">
              {totalCount}
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-4">
            Total recorded transactions
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Subcategories Count
            </p>
            <h3 className="text-2xl font-bold text-slate-900 mt-2">
              {category.subcategories?.length || 0}
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-4">
            Child categories under this category
          </p>
        </div>
      </div>

      {/* Category Details & Recent Transactions layout */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left column: Additional details card */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-slate-200 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4 px-6">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Activity size={16} />
                Properties
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <span className="text-xs text-slate-400 block uppercase font-medium">
                  Category Name
                </span>
                <span className="text-sm font-semibold text-slate-800">
                  {category.name}
                </span>
              </div>

              {category.subcategories && category.subcategories.length > 0 && (
                <div>
                  <span className="text-xs text-slate-400 block uppercase font-medium mb-1">
                    Subcategories
                  </span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {category.subcategories.map((sub) => (
                      <Link key={sub.id} href={`/categories/${sub.id}`}>
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 transition-colors">
                          {sub.name}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-400">
                <Layers size={14} />
                <span>
                  Type:{" "}
                  {category.parentId ? "Child Category" : "Top Level Category"}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column: Recent Transactions */}
        <div className="lg:col-span-2">
          <Card className="border-slate-200 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4 px-6 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <IndianRupee size={18} className="text-slate-400" />
                Category Activity
              </CardTitle>
              <div className="text-xs font-semibold text-slate-500 uppercase bg-slate-100 px-2 py-1 rounded">
                {totalCount} Items
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <TransactionList transactions={transactions} />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-xl p-6 animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-semibold text-slate-900">
              Delete Category
            </h3>
            <p className="text-sm text-slate-500 mt-2">
              Are you sure you want to delete{" "}
              <strong className="text-slate-900">
                &quot;{category.name}&quot;
              </strong>
              ? All subcategories and associated transactions will be affected.
              This action is permanent.
            </p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 min-h-11"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleDelete}
                disabled={loading}
                className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 border-0 min-h-11"
              >
                {loading ? "Deleting..." : "Delete Category"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
