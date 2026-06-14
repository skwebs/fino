"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { transactionSchema } from "@/validators";
import { Button } from "@/components/ui/button";
import { createTransactionAction, updateTransactionAction } from "@/features/transactions/actions";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

import { Account, Category, Person, Tag, TransactionWithDetails } from "@/types";
import { z } from "zod";

type TransactionFormValues = z.infer<typeof transactionSchema>;

export function TransactionForm({ 
  accounts, 
  categories, 
  persons, 
  userId,
  initialData
}: { 
  accounts: Account[], 
  categories: Category[], 
  persons: Person[], 
  tags: Tag[],
  userId: string,
  initialData?: TransactionWithDetails
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: initialData ? {
      type: initialData.type,
      amount: initialData.amount,
      sourceAccountId: initialData.sourceAccountId || "",
      destinationAccountId: initialData.destinationAccountId || "",
      categoryId: initialData.categoryId || "",
      personId: initialData.personId || "",
      description: initialData.description || "",
      date: initialData.date ? new Date(initialData.date) : new Date(),
      tags: initialData.transactionTags?.map(t => t.tagId) || [],
    } : {
      type: "expense",
      date: new Date(),
      amount: "",
      tags: [],
    }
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

  const onSubmit = async (data: TransactionFormValues) => {
    setLoading(true);
    const result = initialData
      ? await updateTransactionAction(initialData.id, userId, data)
      : await createTransactionAction(userId, data);
    setLoading(false);
    
    if (result.success) {
      router.push("/");
    } else {
      alert("Error: " + JSON.stringify(result.error));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Type</label>
          <select 
            {...register("type")} 
            className="w-full p-2 rounded-md border border-slate-200 bg-white"
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
            <option value="transfer">Transfer</option>
            <option value="lend">Lend</option>
            <option value="borrow">Borrow</option>
            <option value="credit_card_expense">Credit Card Expense</option>
            <option value="credit_card_payment">Credit Card Payment</option>
          </select>
          {errors.type && <p className="text-xs text-rose-500">{errors.type.message as string}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Amount</label>
          <input 
            type="text" 
            placeholder="0.00"
            {...register("amount")} 
            className="w-full p-2 rounded-md border border-slate-200 bg-white"
          />
          {errors.amount && <p className="text-xs text-rose-500">{errors.amount.message as string}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Source Account</label>
          <select 
            {...register("sourceAccountId")} 
            className="w-full p-2 rounded-md border border-slate-200 bg-white"
          >
            <option value="">Select Account</option>
            {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Destination Account</label>
          <select 
            {...register("destinationAccountId")} 
            className="w-full p-2 rounded-md border border-slate-200 bg-white"
          >
            <option value="">Select Account (Optional)</option>
            {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Category</label>
          <select 
            {...register("categoryId")} 
            className="w-full p-2 rounded-md border border-slate-200 bg-white"
          >
            <option value="">Select Category</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Person</label>
          <select 
            {...register("personId")} 
            className="w-full p-2 rounded-md border border-slate-200 bg-white"
          >
            <option value="">Select Person (Optional)</option>
            {persons.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Description</label>
        <textarea 
          {...register("description")} 
          className="w-full p-2 rounded-md border border-slate-200 bg-white"
          rows={3}
        />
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
          {loading ? "Saving..." : initialData ? "Save Changes" : "Save Transaction"}
        </Button>
      </div>
    </form>
  );
}
