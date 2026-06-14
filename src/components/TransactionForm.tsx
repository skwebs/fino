"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { transactionSchema } from "@/validators";
import { Button } from "@/components/ui/button";
import { createTransactionAction, updateTransactionAction } from "@/features/transactions/actions";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { SearchableBottomSheet } from "./SearchableBottomSheet";
import { 
  Building2, 
  CreditCard as CreditCardIcon, 
  Wallet, 
  FolderOpen, 
  User, 
  Tag as TagIcon, 
  ChevronDown, 
  Calendar,
  X 
} from "lucide-react";

import { Account, AccountWithDetails, Category, Person, Tag, TransactionWithDetails } from "@/types";
import { z } from "zod";
import { cn, formatCurrency } from "@/lib/utils";

type TransactionFormValues = z.infer<typeof transactionSchema>;

const transactionTypes = [
  { value: "expense", label: "Expense" },
  { value: "income", label: "Income" },
  { value: "transfer", label: "Transfer" },
  { value: "borrow", label: "Borrowed" },
  { value: "lend", label: "Lent" },
  { value: "credit_card_expense", label: "Card Expense" },
  { value: "credit_card_payment", label: "Card Payment" },
];

export function TransactionForm({
  accounts,
  categories,
  persons,
  tags,
  userId,
  initialData,
  preselectedAccountId,
}: {
  accounts: AccountWithDetails[];
  categories: Category[];
  persons: Person[];
  tags: Tag[];
  userId: string;
  initialData?: TransactionWithDetails;
  preselectedAccountId?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [activeSelector, setActiveSelector] = useState<"sourceAccount" | "destinationAccount" | "category" | "person" | "tags" | null>(null);

  // Pre-selection logic
  const preselectedAccount = accounts.find((a) => a.id === preselectedAccountId);
  const isCreditCard = !!preselectedAccount?.creditCard;
  const initialType = initialData
    ? initialData.type
    : isCreditCard
      ? "credit_card_expense"
      : "expense";

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors: formErrors, isDirty },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: initialData
      ? {
          type: initialData.type,
          amount: initialData.amount,
          sourceAccountId: initialData.sourceAccountId || "",
          destinationAccountId: initialData.destinationAccountId || "",
          categoryId: initialData.categoryId || "",
          personId: initialData.personId || "",
          description: initialData.description || "",
          date: initialData.date ? new Date(initialData.date) : new Date(),
          tags: initialData.transactionTags?.map((t) => t.tagId) || [],
        }
      : {
          type: initialType,
          date: new Date(),
          amount: "",
          sourceAccountId:
            initialType === "credit_card_expense" || initialType === "expense"
              ? preselectedAccountId || ""
              : "",
          destinationAccountId: initialType === "income" ? preselectedAccountId || "" : "",
          tags: [],
        },
  });

  const type = watch("type");
  const sourceAccountId = watch("sourceAccountId");
  const destinationAccountId = watch("destinationAccountId");
  const categoryId = watch("categoryId");
  const personId = watch("personId");
  const selectedTagIds = watch("tags") || [];

  // Reset fields on type change
  useEffect(() => {
    if (!initialData) {
      if (type === "expense" || type === "credit_card_expense" || type === "income") {
        setValue("personId", "");
        if (type === "income") {
          setValue("sourceAccountId", "");
          setValue("destinationAccountId", preselectedAccountId || "");
        } else {
          setValue("destinationAccountId", "");
          setValue("sourceAccountId", preselectedAccountId || "");
        }
      } else if (type === "transfer") {
        setValue("categoryId", "");
        setValue("personId", "");
        setValue("sourceAccountId", preselectedAccountId || "");
        setValue("destinationAccountId", "");
      } else if (type === "borrow" || type === "lend") {
        setValue("categoryId", "");
        if (type === "borrow") {
          setValue("sourceAccountId", "");
          setValue("destinationAccountId", preselectedAccountId || "");
        } else {
          setValue("destinationAccountId", "");
          setValue("sourceAccountId", preselectedAccountId || "");
        }
      } else if (type === "credit_card_payment") {
        setValue("categoryId", "");
        setValue("personId", "");
        if (isCreditCard) {
          setValue("destinationAccountId", preselectedAccountId || "");
          setValue("sourceAccountId", "");
        } else {
          setValue("sourceAccountId", preselectedAccountId || "");
          setValue("destinationAccountId", "");
        }
      }
    }
  }, [type, setValue, preselectedAccountId, isCreditCard, initialData]);

  // Date picker handler
  const [dateString, setDateString] = useState(
    initialData?.date
      ? new Date(initialData.date).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0]
  );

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
    // Custom validation check based on type
    const customErrors: Record<string, string> = {};
    if (type === "expense" || type === "credit_card_expense" || type === "lend") {
      if (!data.sourceAccountId) {
        customErrors.sourceAccountId = "Account selection is required";
      }
    }
    if (type === "income" || type === "borrow") {
      if (!data.destinationAccountId) {
        customErrors.destinationAccountId = "Account selection is required";
      }
    }
    if (type === "transfer") {
      if (!data.sourceAccountId) {
        customErrors.sourceAccountId = "Source account is required";
      }
      if (!data.destinationAccountId) {
        customErrors.destinationAccountId = "Destination account is required";
      }
      if (data.sourceAccountId === data.destinationAccountId && data.sourceAccountId) {
        customErrors.destinationAccountId = "Source and Destination accounts must be different";
      }
    }
    if (type === "credit_card_payment") {
      if (!data.sourceAccountId) {
        customErrors.sourceAccountId = "Bank account is required";
      }
      if (!data.destinationAccountId) {
        customErrors.destinationAccountId = "Credit card is required";
      }
    }
    if (type === "borrow" || type === "lend") {
      if (!data.personId) {
        customErrors.personId = "Person is required";
      }
    }

    if (Object.keys(customErrors).length > 0) {
      setValidationErrors(customErrors);
      return;
    }

    setValidationErrors({});
    setLoading(true);

    const result = initialData
      ? await updateTransactionAction(initialData.id, userId, data)
      : await createTransactionAction(userId, data);
    setLoading(false);

    if (result.success) {
      router.push("/");
      router.refresh();
    } else {
      alert("Error: " + JSON.stringify(result.error));
    }
  };

  // Find objects for display
  const selectedSourceAccount = accounts.find((a) => a.id === sourceAccountId);
  const selectedDestinationAccount = accounts.find((a) => a.id === destinationAccountId);
  const selectedCategory = categories.find((c) => c.id === categoryId);
  const selectedPerson = persons.find((p) => p.id === personId);
  const selectedTags = tags.filter((t) => selectedTagIds.includes(t.id));

  // Prepare Items for Selector Modal
  const accountItems = accounts.map((a) => ({
    id: a.id,
    name: a.name,
    subtext: a.bankAccount
      ? `${a.bankAccount.bankName} • •••• ${a.bankAccount.accountNumber.slice(-4)}`
      : a.creditCard
        ? `${a.creditCard.bankName} • •••• ${a.creditCard.lastFourDigits}`
        : a.type?.name || "Account",
    icon: a.bankAccount ? <Building2 size={16} /> : a.creditCard ? <CreditCardIcon size={16} /> : <Wallet size={16} />,
  }));

  const categoryItems = categories.map((c) => ({
    id: c.id,
    name: c.name,
    icon: <FolderOpen size={16} />,
  }));

  const personItems = persons.map((p) => ({
    id: p.id,
    name: p.name,
    subtext: p.phoneNumber || undefined,
    icon: <User size={16} />,
  }));

  const tagItems = tags.map((t) => ({
    id: t.id,
    name: t.name,
    icon: <TagIcon size={16} />,
  }));

  // Determine selector props
  const getSelectorProps = () => {
    switch (activeSelector) {
      case "sourceAccount": {
        let title = "Select Account";
        let filtered = accountItems;
        if (type === "credit_card_expense") {
          title = "Select Credit Card";
          filtered = accountItems.filter((a) => !!accounts.find((ac) => ac.id === a.id)?.creditCard);
        } else if (type === "credit_card_payment") {
          title = "Select Bank Account";
          filtered = accountItems.filter((a) => !!accounts.find((ac) => ac.id === a.id)?.bankAccount);
        } else {
          // General Expense/Lend/Transfer spending: exclude credit cards
          filtered = accountItems.filter((a) => !accounts.find((ac) => ac.id === a.id)?.creditCard);
        }
        return {
          title,
          items: filtered,
          selectedId: sourceAccountId || undefined,
          onSelect: (id: string) => {
            setValue("sourceAccountId", id);
            setValidationErrors((prev) => ({ ...prev, sourceAccountId: "" }));
          },
        };
      }
      case "destinationAccount": {
        let title = "Select Account";
        let filtered = accountItems;
        if (type === "credit_card_payment") {
          title = "Select Credit Card";
          filtered = accountItems.filter((a) => !!accounts.find((ac) => ac.id === a.id)?.creditCard);
        } else if (type === "transfer") {
          filtered = accountItems;
        } else {
          // Income or Borrowing receipt: exclude credit cards
          filtered = accountItems.filter((a) => !accounts.find((ac) => ac.id === a.id)?.creditCard);
        }
        return {
          title,
          items: filtered,
          selectedId: destinationAccountId || undefined,
          onSelect: (id: string) => {
            setValue("destinationAccountId", id);
            setValidationErrors((prev) => ({ ...prev, destinationAccountId: "" }));
          },
        };
      }
      case "category":
        return {
          title: "Select Category",
          items: categoryItems,
          selectedId: categoryId || undefined,
          onSelect: (id: string) => setValue("categoryId", id),
        };
      case "person":
        return {
          title: "Select Person",
          items: personItems,
          selectedId: personId || undefined,
          onSelect: (id: string) => {
            setValue("personId", id);
            setValidationErrors((prev) => ({ ...prev, personId: "" }));
          },
        };
      case "tags":
        return {
          title: "Select Tags",
          items: tagItems,
          isMulti: true,
          selectedIds: selectedTagIds,
          onSelect: () => {},
          onMultiSelectDone: (ids: string[]) => setValue("tags", ids),
        };
      default:
        return null;
    }
  };

  const selectorProps = getSelectorProps();

  // Helper component to render trigger button
  const renderTrigger = (
    label: string,
    displayVal: string | undefined,
    placeholder: string,
    onClick: () => void,
    icon: React.ReactNode,
    error?: string
  ) => (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-slate-700">{label}</label>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "w-full px-4 py-3 rounded-xl border text-left flex items-center justify-between transition-all min-h-12 bg-slate-50/50 hover:bg-slate-50/80 active:bg-slate-100/50",
          error ? "border-rose-300" : "border-slate-200",
          displayVal ? "text-slate-900" : "text-slate-400"
        )}
      >
        <div className="flex items-center gap-2.5 truncate">
          <span className="text-slate-400 shrink-0">{icon}</span>
          <span className="truncate">{displayVal || placeholder}</span>
        </div>
        <ChevronDown size={16} className="text-slate-400 shrink-0 ml-1" />
      </button>
      {error && <p className="text-xs text-rose-500 mt-1">{error}</p>}
    </div>
  );

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
        {/* Segmented Control for Transaction Type */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Transaction Type</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {transactionTypes.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setValue("type", t.value as any)}
                className={cn(
                  "py-3 px-3 rounded-xl border text-xs font-semibold text-center transition-all",
                  "focus:outline-none focus:ring-2 focus:ring-blue-500/20",
                  type === t.value
                    ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Amount & Date Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Amount</label>
            <div className="relative">
              <span className="absolute left-4 top-3 text-slate-400 font-semibold text-sm">₹</span>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                {...register("amount")}
                className="w-full pl-8 pr-4 py-3 rounded-xl border border-slate-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm font-semibold min-h-12"
              />
            </div>
            {formErrors.amount && <p className="text-xs text-rose-500">{formErrors.amount.message as string}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Date</label>
            <div className="relative">
              <input
                type="date"
                value={dateString}
                onChange={(e) => {
                  setDateString(e.target.value);
                  setValue("date", new Date(e.target.value));
                }}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm min-h-12"
              />
            </div>
          </div>
        </div>

        {/* Dynamic Fields Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Source Account Field (Bank Account / Card / Cash Wallet) */}
          {(type === "expense" ||
            type === "credit_card_expense" ||
            type === "transfer" ||
            type === "lend" ||
            type === "credit_card_payment") &&
            renderTrigger(
              type === "credit_card_payment"
                ? "Source Bank Account"
                : type === "credit_card_expense"
                  ? "Credit Card"
                  : "Account",
              selectedSourceAccount?.name,
              type === "credit_card_payment"
                ? "Select Bank Account"
                : type === "credit_card_expense"
                  ? "Select Credit Card"
                  : "Select Account",
              () => setActiveSelector("sourceAccount"),
              type === "credit_card_expense" ? <CreditCardIcon size={16} /> : <Building2 size={16} />,
              validationErrors.sourceAccountId
            )}

          {/* Destination Account Field */}
          {(type === "income" ||
            type === "transfer" ||
            type === "borrow" ||
            type === "credit_card_payment") &&
            renderTrigger(
              type === "credit_card_payment"
                ? "Destination Credit Card"
                : "Account",
              selectedDestinationAccount?.name,
              type === "credit_card_payment"
                ? "Select Credit Card"
                : "Select Account",
              () => setActiveSelector("destinationAccount"),
              type === "credit_card_payment" ? <CreditCardIcon size={16} /> : <Building2 size={16} />,
              validationErrors.destinationAccountId
            )}

          {/* Person Field */}
          {(type === "borrow" || type === "lend") &&
            renderTrigger(
              "Person",
              selectedPerson?.name,
              "Select Person",
              () => setActiveSelector("person"),
              <User size={16} />,
              validationErrors.personId
            )}

          {/* Category Field */}
          {(type === "expense" || type === "income" || type === "credit_card_expense") &&
            renderTrigger(
              "Category (Optional)",
              selectedCategory?.name,
              "Select Category",
              () => setActiveSelector("category"),
              <FolderOpen size={16} />
            )}
        </div>

        {/* Tags Field (Multi-select) */}
        {(type === "expense" || type === "income" || type === "credit_card_expense") && (
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Tags (Optional)</label>
            <button
              type="button"
              onClick={() => setActiveSelector("tags")}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-left flex items-center justify-between transition-all min-h-12 bg-slate-50/50 hover:bg-slate-50/80 active:bg-slate-100/50 text-slate-400"
            >
              <div className="flex items-center gap-2.5 truncate">
                <TagIcon size={16} className="text-slate-400 shrink-0" />
                <span>
                  {selectedTags.length > 0
                    ? `${selectedTags.length} tag(s) selected`
                    : "Select Tags"}
                </span>
              </div>
              <ChevronDown size={16} className="text-slate-400 shrink-0 ml-1" />
            </button>

            {/* Display Selected Tags Badges */}
            {selectedTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {selectedTags.map((tag) => (
                  <span
                    key={tag.id}
                    className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-700/10 shadow-sm"
                  >
                    {tag.name}
                    <button
                      type="button"
                      onClick={() =>
                        setValue(
                          "tags",
                          selectedTagIds.filter((id) => id !== tag.id)
                        )
                      }
                      className="w-3.5 h-3.5 rounded-full flex items-center justify-center hover:bg-blue-100 text-blue-500 hover:text-blue-700 transition-colors"
                    >
                      <X size={10} strokeWidth={2.5} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Description Field */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Description (Optional)</label>
          <textarea
            {...register("description")}
            placeholder="Add note..."
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm min-h-20 resize-none"
            rows={3}
          />
        </div>

        {/* Submit Actions */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-6 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            className="w-full sm:w-auto min-h-11 rounded-xl"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto min-h-11 px-8 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold shadow-sm transition-all"
          >
            {loading ? "Saving..." : initialData ? "Save Changes" : "Save Transaction"}
          </Button>
        </div>
      </form>

      {/* Shared bottom-sheet selector overlay */}
      {selectorProps && (
        <SearchableBottomSheet
          isOpen={activeSelector !== null}
          onClose={() => setActiveSelector(null)}
          {...selectorProps}
        />
      )}
    </div>
  );
}
