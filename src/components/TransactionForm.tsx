"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { transactionSchema } from "@/validators";
import { Button } from "@/components/ui/button";
import { createTransactionAction, updateTransactionAction, uploadFileAction } from "@/features/transactions/actions";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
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
  Clock,
  X,
  ReceiptIndianRupee,
  Utensils, 
  Car, 
  Home, 
  ShoppingBag, 
  HeartPulse, 
  BookOpen, 
  Gift,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowRightLeft,
  Handshake,
  Landmark,
  Paperclip,
  Loader2,
  Image as ImageIcon,
  Trash2
} from "lucide-react";

import { Account, AccountWithDetails, Category, Person, Tag, TransactionWithDetails } from "@/types";
import { z } from "zod";
import { cn, formatCurrency } from "@/lib/utils";

type TransactionFormValues = z.infer<typeof transactionSchema>;

const transactionTypes = [
  { value: "expense", label: "Expense", icon: <ArrowUpRight size={16} /> },
  { value: "income", label: "Income", icon: <ArrowDownLeft size={16} /> },
  { value: "transfer", label: "Transfer", icon: <ArrowRightLeft size={16} /> },
  { value: "borrow", label: "Borrowed", icon: <Handshake size={16} /> },
  { value: "lend", label: "Lent", icon: <Handshake size={16} /> },
  { value: "credit_card_expense", label: "Card Expense", icon: <CreditCardIcon size={16} /> },
  { value: "credit_card_payment", label: "Card Payment", icon: <Landmark size={16} /> },
];

// Map category keywords to premium icons
const getCategoryIcon = (name: string) => {
  const lower = name.toLowerCase();
  if (lower.includes("food") || lower.includes("eat") || lower.includes("restaurant") || lower.includes("dining")) return <Utensils size={16} />;
  if (lower.includes("travel") || lower.includes("cab") || lower.includes("transport") || lower.includes("fuel") || lower.includes("car")) return <Car size={16} />;
  if (lower.includes("home") || lower.includes("rent") || lower.includes("house") || lower.includes("flat")) return <Home size={16} />;
  if (lower.includes("shop") || lower.includes("clothing") || lower.includes("grocer") || lower.includes("supermarket")) return <ShoppingBag size={16} />;
  if (lower.includes("medical") || lower.includes("health") || lower.includes("doctor") || lower.includes("hospital") || lower.includes("medicine")) return <HeartPulse size={16} />;
  if (lower.includes("education") || lower.includes("book") || lower.includes("school") || lower.includes("course")) return <BookOpen size={16} />;
  if (lower.includes("gift") || lower.includes("present") || lower.includes("donation")) return <Gift size={16} />;
  return <FolderOpen size={16} />;
};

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
  const [uploading, setUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [deletedAttachmentIds, setDeletedAttachmentIds] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [activeSelector, setActiveSelector] = useState<"type" | "sourceAccount" | "destinationAccount" | "category" | "person" | "tags" | null>(null);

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
            initialType === "credit_card_expense" || initialType === "expense" || initialType === "lend"
              ? preselectedAccountId || ""
              : "",
          destinationAccountId:
            initialType === "income" || initialType === "borrow" ? preselectedAccountId || "" : "",
          tags: [],
        },
  });

  const type = watch("type");
  const sourceAccountId = watch("sourceAccountId");
  const destinationAccountId = watch("destinationAccountId");
  const categoryId = watch("categoryId");
  const personId = watch("personId");
  const selectedTagIds = watch("tags") || [];

  // Helper functions for formatting local dates and times
  const getLocalDateString = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const getLocalTimeString = (date: Date) => {
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  const initDate = initialData?.date ? new Date(initialData.date) : new Date();
  const [dateString, setDateString] = useState(getLocalDateString(initDate));
  const [timeString, setTimeString] = useState(getLocalTimeString(initDate));

  // Keep combined timestamp synced in form state
  const updateDateTime = (dStr: string, tStr: string) => {
    if (dStr && tStr) {
      const [year, month, day] = dStr.split("-").map(Number);
      const [hours, minutes] = tStr.split(":").map(Number);
      const combined = new Date(year, month - 1, day, hours, minutes);
      setValue("date", combined, { shouldDirty: true });
    }
  };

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

  const handleCancel = () => {
    if (isDirty || deletedAttachmentIds.length > 0 || selectedFiles.length > 0) {
      if (!confirm("You have unsaved changes. Are you sure you want to discard them?")) {
        return;
      }
    }
    router.back();
  };

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty || deletedAttachmentIds.length > 0 || selectedFiles.length > 0) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty, deletedAttachmentIds, selectedFiles]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setSelectedFiles((prev) => [...prev, ...files]);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingAttachment = (id: string) => {
    setDeletedAttachmentIds((prev) => [...prev, id]);
  };

  // Helper to check if file is image for local preview
  const isLocalImage = (file: File) => file.type.startsWith('image/');

  const onSubmit = async (data: TransactionFormValues) => {
    // Combine Date and Time components
    const [year, month, day] = dateString.split("-").map(Number);
    const [hours, minutes] = timeString.split(":").map(Number);
    const combinedDate = new Date(year, month - 1, day, hours, minutes);
    data.date = combinedDate;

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

    // Handle File Uploads
    const uploadedAttachments: { fileName: string; fileUrl: string; fileType?: string }[] = [];
    if (selectedFiles.length > 0) {
      setUploading(true);
      for (const file of selectedFiles) {
        const formData = new FormData();
        formData.append("file", file);
        const uploadResult = await uploadFileAction(formData);
        if (uploadResult.success && uploadResult.url) {
          uploadedAttachments.push({
            fileName: uploadResult.fileName || file.name,
            fileUrl: uploadResult.url,
            fileType: uploadResult.fileType || file.type,
          });
        } else {
          alert(`Failed to upload ${file.name}: ${uploadResult.error}`);
          setLoading(false);
          setUploading(false);
          return;
        }
      }
      setUploading(false);
    }

    const result = initialData
      ? await updateTransactionAction(initialData.id, userId, data, uploadedAttachments, deletedAttachmentIds)
      : await createTransactionAction(userId, data, uploadedAttachments);
    setLoading(false);

    if (result.success) {
      router.push("/");
      router.refresh();
    } else {
      alert("Error: " + JSON.stringify(result.error));
    }
  };

  // Prepare Items for Selector Modal
  const accountItems = accounts.map((a) => ({
    id: a.id,
    name: a.name,
    subtext: a.bankAccount
      ? `${a.bankAccount.bankName} • •••• ${a.bankAccount.accountNumber.slice(-4)}`
      : a.creditCard
        ? `${a.creditCard.bankName} • •••• ${a.creditCard.lastFourDigits}`
        : a.type?.name || "Account",
    icon: a.type?.name === "Bank" ? (
      <Building2 size={16} />
    ) : a.type?.name === "Credit Card" ? (
      <CreditCardIcon size={16} />
    ) : a.type?.name === "Cash" ? (
      <Wallet size={16} />
    ) : (
      <User size={16} />
    ),
    group: a.type?.name === "Bank"
      ? "Bank Accounts"
      : a.type?.name === "Credit Card"
        ? "Credit Cards"
        : a.type?.name === "Cash"
          ? "Cash Accounts"
          : "People / Ledger Accounts",
  }));

  const categoryItems = categories.map((c) => ({
    id: c.id,
    name: c.name,
    icon: getCategoryIcon(c.name),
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

  // Find objects for display
  const selectedSourceAccount = accounts.find((a) => a.id === sourceAccountId);
  const selectedDestinationAccount = accounts.find((a) => a.id === destinationAccountId);
  const selectedSourceAccountItem = accountItems.find((a) => a.id === sourceAccountId);
  const selectedDestinationAccountItem = accountItems.find((a) => a.id === destinationAccountId);
  const selectedCategory = categories.find((c) => c.id === categoryId);
  const selectedPerson = persons.find((p) => p.id === personId);
  const selectedTags = tags.filter((t) => selectedTagIds.includes(t.id));

  // Determine selector props
  const getSelectorProps = () => {
    switch (activeSelector) {
      case "type":
        return {
          title: "Select Transaction Type",
          items: transactionTypes.map((t) => ({
            id: t.value,
            name: t.label,
            icon: t.icon,
          })),
          selectedId: type,
          onSelect: (id: string) => {
            setValue("type", id as any);
            setValidationErrors((prev) => ({ ...prev, type: "" }));
          },
        };
      case "sourceAccount": {
        let title = "Select Account";
        let filtered = accountItems;
        if (type === "credit_card_expense") {
          title = "Select Credit Card";
          filtered = accountItems.filter((a) => !!accounts.find((ac) => ac.id === a.id)?.creditCard);
        } else if (type === "credit_card_payment") {
          title = "Select Bank Account";
          filtered = accountItems.filter((a) => !!accounts.find((ac) => ac.id === a.id)?.bankAccount);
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
    error?: string,
    className?: string
  ) => (
    <div className={cn("space-y-0.5", className)}>
      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-tight ml-0.5">{label}</label>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "w-full px-3 py-2 rounded-xl border text-left flex items-center justify-between transition-all min-h-11 bg-slate-50/50 hover:bg-slate-50/80 active:bg-slate-100/50 text-sm",
          error ? "border-rose-300 ring-1 ring-rose-300" : "border-slate-200",
          displayVal ? "text-slate-900 font-semibold" : "text-slate-400"
        )}
      >
        <div className="flex items-center gap-2 truncate">
          <span className="text-slate-400 shrink-0">{icon}</span>
          <span className="truncate">{displayVal || placeholder}</span>
        </div>
        <ChevronDown size={14} className="text-slate-400 shrink-0 ml-1" />
      </button>
      {error && <p className="text-[10px] text-rose-500 font-medium mt-0.5 ml-0.5">{error}</p>}
    </div>
  );

  const existingAttachments = initialData?.attachments?.filter(att => !deletedAttachmentIds.includes(att.id)) || [];

  return (
    <div className="space-y-3">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-2 max-w-2xl">
        {/* 1. Amount & Transaction Type Row */}
        <div className="flex gap-2.5">
          <div className="w-[68%] space-y-0.5">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-tight ml-0.5">Amount</label>
            <div className="relative">
              <span className="absolute left-3 top-[13px] text-slate-400 font-bold text-base leading-none">₹</span>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                {...register("amount")}
                className="w-full pl-7 pr-3 py-2 rounded-xl border border-slate-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-base font-bold min-h-11"
              />
            </div>
            {formErrors.amount && <p className="text-[10px] text-rose-500 font-medium mt-0.5 ml-0.5">{formErrors.amount.message as string}</p>}
          </div>

          {renderTrigger(
            "Type",
            transactionTypes.find((t) => t.value === type)?.label || "Expense",
            "Type",
            () => setActiveSelector("type"),
            transactionTypes.find((t) => t.value === type)?.icon || <ReceiptIndianRupee size={16} />,
            undefined,
            "flex-1"
          )}
        </div>

        {/* 2. Date + Time Row */}
        <div className="flex gap-2.5">
          <div className="w-[60%] space-y-0.5">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-tight ml-0.5">Date</label>
            <div className="relative flex items-center group">
              <span className="absolute left-3 text-slate-400 pointer-events-none group-focus-within:text-blue-500 transition-colors"><Calendar size={14} /></span>
              <input
                type="date"
                value={dateString}
                onChange={(e) => {
                  setDateString(e.target.value);
                  updateDateTime(e.target.value, timeString);
                }}
                className="w-full pl-8 pr-8 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-semibold min-h-11 appearance-none"
              />
              <ChevronDown size={14} className="absolute right-3 text-slate-400 pointer-events-none" />
            </div>
          </div>
          <div className="flex-1 space-y-0.5">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-tight ml-0.5">Time</label>
            <div className="relative flex items-center group">
              <span className="absolute left-3 text-slate-400 pointer-events-none group-focus-within:text-blue-500 transition-colors"><Clock size={14} /></span>
              <input
                type="time"
                value={timeString}
                onChange={(e) => {
                  setTimeString(e.target.value);
                  updateDateTime(dateString, e.target.value);
                }}
                className="w-full pl-8 pr-8 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-semibold min-h-11 appearance-none"
              />
              <ChevronDown size={14} className="absolute right-3 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* 3. Accounts & Dynamic Fields Row */}
        <div className="flex flex-col gap-2">
          {/* Source Account (Bank / Cash / Card) */}
          {(type === "expense" ||
            type === "credit_card_expense" ||
            type === "transfer" ||
            type === "lend" ||
            type === "credit_card_payment") &&
            renderTrigger(
              type === "credit_card_payment"
                ? "From Bank Account"
                : type === "credit_card_expense"
                  ? "Credit Card"
                  : "Account / Wallet",
              selectedSourceAccount?.name,
              type === "credit_card_payment"
                ? "Select Bank"
                : type === "credit_card_expense"
                  ? "Select Card"
                  : "Select Account",
              () => setActiveSelector("sourceAccount"),
              selectedSourceAccountItem?.icon || (type === "credit_card_expense" ? <CreditCardIcon size={16} /> : <Building2 size={16} />),
              validationErrors.sourceAccountId
            )}

          {/* Destination Account */}
          {(type === "income" ||
            type === "transfer" ||
            type === "borrow" ||
            type === "credit_card_payment") &&
            renderTrigger(
              type === "credit_card_payment"
                ? "To Credit Card"
                : "To Account",
              selectedDestinationAccount?.name,
              type === "credit_card_payment"
                ? "Select Card"
                : "Select Account",
              () => setActiveSelector("destinationAccount"),
              selectedDestinationAccountItem?.icon || (type === "credit_card_payment" ? <CreditCardIcon size={16} /> : <Building2 size={16} />),
              validationErrors.destinationAccountId
            )}

          {/* Person (For Lend / Borrow) */}
          {(type === "borrow" || type === "lend") &&
            renderTrigger(
              "Person",
              selectedPerson?.name,
              "Select Person",
              () => setActiveSelector("person"),
              <User size={16} />,
              validationErrors.personId
            )}
        </div>

        {/* 4. Category & Tags Row */}
        {(type === "expense" || type === "income" || type === "credit_card_expense") && (
          <div className="space-y-2">
            <div className="flex gap-2.5">
              {/* Category Selector */}
              {renderTrigger(
                "Category",
                selectedCategory?.name,
                "Select Category",
                () => setActiveSelector("category"),
                selectedCategory ? getCategoryIcon(selectedCategory.name) : <FolderOpen size={16} />,
                undefined,
                "w-[60%]"
              )}

              {/* Tags Selector */}
              <div className="flex-1 space-y-0.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-tight ml-0.5">Tags</label>
                <button
                  type="button"
                  onClick={() => setActiveSelector("tags")}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-left flex items-center justify-between transition-all min-h-11 bg-slate-50/50 hover:bg-slate-50/80 active:bg-slate-100/50 text-sm text-slate-400"
                >
                  <div className="flex items-center gap-2 truncate">
                    <TagIcon size={16} className="text-slate-400 shrink-0" />
                    <span className="truncate">
                      {selectedTags.length > 0
                        ? `${selectedTags.length} tags`
                        : "Tags"}
                    </span>
                  </div>
                  <ChevronDown size={14} className="text-slate-400 shrink-0 ml-1" />
                </button>
              </div>
            </div>

            {/* Chip UI for Selected Tags */}
            {selectedTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {selectedTags.map((tag) => (
                  <span
                    key={tag.id}
                    className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 ring-1 ring-inset ring-blue-700/10 shadow-sm"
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

        {/* 5. Attachments (Optional) */}
        <div className="space-y-0.5">
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-tight ml-0.5">Attachments</label>
          <div className="space-y-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              multiple
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/50 transition-all text-sm text-slate-600 w-full justify-center min-h-11 bg-slate-50/30"
            >
              <Paperclip size={16} className="text-slate-400" />
              <span className="font-medium">Add receipt or document</span>
            </button>

            {existingAttachments.length > 0 && (
              <div className="grid grid-cols-1 gap-1.5">
                {existingAttachments.map((att) => (
                  <div key={att.id} className="flex items-center justify-between p-2 rounded-xl bg-blue-50/30 border border-blue-100 group">
                    <div className="flex items-center gap-2 truncate">
                      <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                        <Paperclip size={14} className="text-blue-500" />
                      </div>
                      <span className="text-xs font-semibold text-slate-700 truncate">{att.fileName}</span>
                    </div>
                    <div className="flex items-center gap-3 pr-1">
                      <a href={att.fileUrl} target="_blank" rel="noopener noreferrer" className="text-[11px] font-bold text-blue-600 hover:underline">View</a>
                      <button 
                        type="button" 
                        onClick={() => removeExistingAttachment(att.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                        title="Remove attachment"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedFiles.length > 0 && (
              <div className="grid grid-cols-1 gap-1.5">
                {selectedFiles.map((file, index) => {
                  const isImg = isLocalImage(file);
                  const previewUrl = isImg ? URL.createObjectURL(file) : null;
                  
                  return (
                    <div key={index} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="flex items-center gap-2 truncate">
                        {isImg ? (
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-200 shrink-0 border border-slate-100">
                            <img 
                              src={previewUrl!} 
                              alt="preview" 
                              className="w-full h-full object-cover"
                              onLoad={() => {
                                if (previewUrl) URL.revokeObjectURL(previewUrl);
                              }}
                            />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-slate-200 flex items-center justify-center shrink-0">
                            <Paperclip size={14} className="text-slate-500" />
                          </div>
                        )}
                        <div className="truncate">
                          <p className="text-xs font-semibold text-slate-700 truncate">{file.name}</p>
                          <p className="text-[10px] font-bold text-slate-400">{(file.size / 1024).toFixed(1)} KB</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="p-1.5 hover:bg-slate-200 rounded-full text-slate-400 hover:text-rose-500 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* 6. Description (Optional) */}
        <div className="space-y-0.5">
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-tight ml-0.5">Description</label>
          <textarea
            {...register("description")}
            placeholder="Add a note or description..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm min-h-[72px] max-h-32 resize-none"
            rows={3}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            className="w-full sm:w-auto min-h-11 rounded-xl font-bold text-slate-600"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading || uploading}
            className="w-full sm:w-auto min-h-11 px-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold shadow-sm transition-all"
          >
            {uploading ? (
              <span className="flex items-center gap-2">
                <Loader2 size={16} className="animate-spin" />
                Uploading...
              </span>
            ) : loading ? (
              "Saving..."
            ) : initialData ? (
              "Save Changes"
            ) : (
              "Save Transaction"
            )}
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
