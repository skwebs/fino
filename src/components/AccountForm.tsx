"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  accountSchema,
  bankAccountSchema,
  creditCardSchema,
} from "@/validators";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  createAccountAction,
  updateAccountAction,
} from "@/features/accounts/actions";
import { AccountType, AccountWithDetails } from "@/types";

// Combined schema for the form
const combinedSchema = accountSchema.extend({
  bankDetails: bankAccountSchema.optional(),
  cardDetails: creditCardSchema.optional(),
});

type AccountFormValues = z.input<typeof combinedSchema>;

export function AccountForm({
  accountTypes,
  userId,
  initialData,
}: {
  accountTypes: AccountType[];
  userId: string;
  initialData?: AccountWithDetails;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<AccountFormValues>({
    resolver: zodResolver(combinedSchema),
    defaultValues: initialData
      ? {
          name: initialData.name,
          typeId: initialData.typeId,
          bankDetails: initialData.bankAccount
            ? {
                bankName: initialData.bankAccount.bankName,
                accountNumber: initialData.bankAccount.accountNumber,
                minAverageBalance:
                  initialData.bankAccount.minAverageBalance || "0",
                ifsc: initialData.bankAccount.ifsc || "",
                branch: initialData.bankAccount.branch || "",
              }
            : undefined,
          cardDetails: initialData.creditCard
            ? {
                cardName: initialData.creditCard.cardName,
                bankName: initialData.creditCard.bankName,
                lastFourDigits: initialData.creditCard.lastFourDigits,
                creditLimit: initialData.creditCard.creditLimit,
                billingDay: initialData.creditCard.billingDay,
                gracePeriodDays: initialData.creditCard.gracePeriodDays,
              }
            : undefined,
        }
      : undefined,
  });

  const selectedTypeId = useWatch({
    control,
    name: "typeId",
  });
  const selectedType = accountTypes.find((t) => t.id === selectedTypeId)?.name;

  const handleCancel = () => {
    if (isDirty) {
      if (
        !confirm(
          "You have unsaved changes. Are you sure you want to discard them?",
        )
      ) {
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

  const onSubmit = async (data: AccountFormValues) => {
    setLoading(true);
    const result = initialData
      ? await updateAccountAction(initialData.id, userId, data)
      : await createAccountAction(userId, data);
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
            {accountTypes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          {errors.typeId && (
            <p className="text-xs text-rose-500">
              {errors.typeId.message as string}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Account Display Name</label>
          <input
            {...register("name")}
            placeholder="e.g., My Salary Account, HDFC Regalia"
            className="w-full p-2 rounded-md border border-slate-200 bg-white"
          />
          {errors.name && (
            <p className="text-xs text-rose-500">
              {errors.name.message as string}
            </p>
          )}
        </div>

        {selectedType === "Bank" && (
          <div className="p-4 bg-slate-50 rounded-lg space-y-4 border border-slate-100">
            <h3 className="font-medium text-slate-700">Bank Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm">Bank Name</label>
                <input
                  {...register("bankDetails.bankName")}
                  className="w-full p-2 rounded-md border border-slate-200 bg-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm">Account Number</label>
                <input
                  {...register("bankDetails.accountNumber")}
                  className="w-full p-2 rounded-md border border-slate-200 bg-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm">IFSC Code (Optional)</label>
                <input
                  {...register("bankDetails.ifsc")}
                  className="w-full p-2 rounded-md border border-slate-200 bg-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm">Branch Name (Optional)</label>
                <input
                  {...register("bankDetails.branch")}
                  className="w-full p-2 rounded-md border border-slate-200 bg-white"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm">Min. Average Balance (MAB)</label>
              <input
                {...register("bankDetails.minAverageBalance")}
                className="w-full p-2 rounded-md border border-slate-200 bg-white"
                placeholder="0.00"
              />
            </div>
          </div>
        )}

        {selectedType === "Credit Card" && (
          <div className="p-4 bg-slate-50 rounded-lg space-y-4 border border-slate-100">
            <h3 className="font-medium text-slate-700">Card Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm">Card Name</label>
                <input
                  {...register("cardDetails.cardName")}
                  className="w-full p-2 rounded-md border border-slate-200 bg-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm">Bank Name</label>
                <input
                  {...register("cardDetails.bankName")}
                  className="w-full p-2 rounded-md border border-slate-200 bg-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm">Last 4 Digits</label>
                <input
                  {...register("cardDetails.lastFourDigits")}
                  maxLength={4}
                  className="w-full p-2 rounded-md border border-slate-200 bg-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm">Billing Day</label>
                <input
                  type="number"
                  {...register("cardDetails.billingDay", {
                    valueAsNumber: true,
                  })}
                  className="w-full p-2 rounded-md border border-slate-200 bg-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm">Grace Period (Days)</label>
                <input
                  type="number"
                  {...register("cardDetails.gracePeriodDays", { valueAsNumber: true })}
                  className="w-full p-2 rounded-md border border-slate-200 bg-white"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm">Credit Limit</label>
              <input
                {...register("cardDetails.creditLimit")}
                className="w-full p-2 rounded-md border border-slate-200 bg-white"
                placeholder="0.00"
              />
            </div>
          </div>
        )}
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
          {loading
            ? "Saving..."
            : initialData
              ? "Save Changes"
              : "Create Account"}
        </Button>
      </div>
    </form>
  );
}
