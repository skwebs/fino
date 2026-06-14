"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { transactionSchema } from "@/validators";
import { Button } from "@/components/ui/button";
import { createTransactionAction } from "@/features/transactions/actions";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Account, Category, Person, Tag } from "@/types";
import { z } from "zod";

type TransactionFormValues = z.infer<typeof transactionSchema>;

export function TransactionForm({ 
  accounts, 
  categories, 
  persons, 
  tags,
  userId 
}: { 
  accounts: Account[], 
  categories: Category[], 
  persons: Person[], 
  tags: Tag[],
  userId: string 
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, watch } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: "expense",
      date: new Date(),
      amount: "",
    }
  });

  const transactionType = watch("type");

  const onSubmit = async (data: TransactionFormValues) => {
    setLoading(true);
    const result = await createTransactionAction(userId, data);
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

      <Button type="submit" disabled={loading} className="w-full py-6 text-lg">
        {loading ? "Saving..." : "Save Transaction"}
      </Button>
    </form>
  );
}
