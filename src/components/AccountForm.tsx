"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { accountSchema, bankAccountSchema, creditCardSchema } from "@/validators";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createAccountAction } from "@/features/accounts/actions";
import { AccountType } from "@/types";

// Combined schema for the form
const combinedSchema = accountSchema.extend({
  bankDetails: bankAccountSchema.optional(),
  cardDetails: creditCardSchema.optional(),
});

type AccountFormValues = z.input<typeof combinedSchema>;

export function AccountForm({ accountTypes, userId }: { accountTypes: AccountType[], userId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<AccountFormValues>({
    resolver: zodResolver(combinedSchema),
  });

  const selectedTypeId = watch("typeId");
  const selectedType = accountTypes.find(t => t.id === selectedTypeId)?.name;

  const onSubmit = async (data: AccountFormValues) => {
    setLoading(true);
    const result = await createAccountAction(userId, data);
    setLoading(false);
    
    if (result.success) {
      router.push("/accounts");
    } else {
      alert("Error: " + result.error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Account Type</label>
          <select 
            {...register("typeId")} 
            className="w-full p-2 rounded-md border border-slate-200 bg-white"
          >
            <option value="">Select Type</option>
            {accountTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          {errors.typeId && <p className="text-xs text-rose-500">{errors.typeId.message as string}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Account Display Name</label>
          <input 
            {...register("name")} 
            placeholder="e.g., My Salary Account, HDFC Regalia"
            className="w-full p-2 rounded-md border border-slate-200 bg-white"
          />
          {errors.name && <p className="text-xs text-rose-500">{errors.name.message as string}</p>}
        </div>

        {selectedType === 'Bank' && (
          <div className="p-4 bg-slate-50 rounded-lg space-y-4 border border-slate-100">
            <h3 className="font-medium text-slate-700">Bank Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm">Bank Name</label>
                <input {...register("bankDetails.bankName")} className="w-full p-2 rounded-md border border-slate-200 bg-white" />
              </div>
              <div className="space-y-2">
                <label className="text-sm">Account Number</label>
                <input {...register("bankDetails.accountNumber")} className="w-full p-2 rounded-md border border-slate-200 bg-white" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm">Min. Average Balance (MAB)</label>
              <input {...register("bankDetails.minAverageBalance")} className="w-full p-2 rounded-md border border-slate-200 bg-white" placeholder="0.00" />
            </div>
          </div>
        )}

        {selectedType === 'Credit Card' && (
          <div className="p-4 bg-slate-50 rounded-lg space-y-4 border border-slate-100">
            <h3 className="font-medium text-slate-700">Card Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm">Card Name</label>
                <input {...register("cardDetails.cardName")} className="w-full p-2 rounded-md border border-slate-200 bg-white" />
              </div>
              <div className="space-y-2">
                <label className="text-sm">Bank Name</label>
                <input {...register("cardDetails.bankName")} className="w-full p-2 rounded-md border border-slate-200 bg-white" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm">Last 4 Digits</label>
                <input {...register("cardDetails.lastFourDigits")} maxLength={4} className="w-full p-2 rounded-md border border-slate-200 bg-white" />
              </div>
              <div className="space-y-2">
                <label className="text-sm">Billing Day</label>
                <input type="number" {...register("cardDetails.billingDay", { valueAsNumber: true })} className="w-full p-2 rounded-md border border-slate-200 bg-white" />
              </div>
              <div className="space-y-2">
                <label className="text-sm">Due Day</label>
                <input type="number" {...register("cardDetails.dueDay", { valueAsNumber: true })} className="w-full p-2 rounded-md border border-slate-200 bg-white" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm">Credit Limit</label>
              <input {...register("cardDetails.creditLimit")} className="w-full p-2 rounded-md border border-slate-200 bg-white" placeholder="0.00" />
            </div>
          </div>
        )}
      </div>

      <Button type="submit" disabled={loading} className="w-full py-6 text-lg">
        {loading ? "Saving..." : "Create Account"}
      </Button>
    </form>
  );
}
