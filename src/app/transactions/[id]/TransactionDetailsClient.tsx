"use client";

import { formatCurrency, formatDate, cn } from "@/lib/utils";
import {
  ReceiptIndianRupee,
  Pencil,
  Trash2,
  ArrowLeft,
  Calendar,
  Building,
  Tag as TagIcon,
  User,
  Layers,
  Info,
  Paperclip,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { deleteTransactionAction } from "@/features/transactions/actions";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TransactionWithDetails } from "@/types";

const USER_ID = "default-user-id";

const isImage = (url: string) => {
  const extension = url.split('.').pop()?.toLowerCase();
  return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(extension || '');
};

export default function TransactionDetailsClient({
  transaction,
}: {
  transaction: TransactionWithDetails;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    const res = await deleteTransactionAction(transaction.id, USER_ID);
    setLoading(false);
    if (res?.success) {
      router.push("/transactions");
      router.refresh();
    } else {
      alert("Failed to delete transaction");
    }
  };

  const isIncome = transaction.type === "income";

  return (
    <div className="space-y-8 max-w-3xl mx-auto pb-24 px-4 sm:px-6">
      {/* Back button and main header */}
      <div className="flex flex-col gap-4">
        <div>
          <Link
            href="/transactions"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors min-h-11 px-2 -ml-2 rounded-lg hover:bg-slate-100/50"
          >
            <ArrowLeft size={16} />
            Back to Transactions
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm border",
                isIncome
                  ? "bg-emerald-50 border-emerald-100 text-emerald-600"
                  : "bg-slate-50 border-slate-100 text-slate-600",
              )}
            >
              <ReceiptIndianRupee size={24} />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 truncate max-w-75 sm:max-w-md">
                {transaction.description ||
                  transaction.category?.name ||
                  "Transaction"}
              </h1>
              <p className="text-sm text-slate-500 flex items-center gap-2 mt-0.5">
                <span className="font-semibold text-slate-700 capitalize">
                  {transaction.type.replace(/_/g, " ")}
                </span>
                <span className="text-slate-300">•</span>
                <span>{formatDate(new Date(transaction.date))}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href={`/transactions/${transaction.id}/edit`}>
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

      {/* Main Details Card */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-slate-50/50 border-b border-slate-100 p-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Transaction Amount
          </p>
          <h2
            className={cn(
              "text-3xl sm:text-4xl font-extrabold mt-2",
              isIncome ? "text-emerald-600" : "text-slate-900",
            )}
          >
            {isIncome ? "+" : "-"}
            {formatCurrency(parseFloat(transaction.amount))}
          </h2>
        </div>

        <CardContent className="p-6 divide-y divide-slate-100">
          <div className="py-4 grid grid-cols-3 gap-4">
            <span className="text-sm text-slate-400 flex items-center gap-2 font-medium">
              <Calendar size={16} />
              Date
            </span>
            <span className="col-span-2 text-sm font-semibold text-slate-800">
              {formatDate(new Date(transaction.date))}
            </span>
          </div>

          {transaction.sourceAccount && (
            <div className="py-4 grid grid-cols-3 gap-4">
              <span className="text-sm text-slate-400 flex items-center gap-2 font-medium">
                <Building size={16} />
                Source Account
              </span>
              <Link
                href={`/accounts/${transaction.sourceAccount.id}`}
                className="col-span-2 text-sm font-semibold text-blue-600 hover:underline"
              >
                {transaction.sourceAccount.name}
              </Link>
            </div>
          )}

          {transaction.destinationAccount && (
            <div className="py-4 grid grid-cols-3 gap-4">
              <span className="text-sm text-slate-400 flex items-center gap-2 font-medium">
                <Building size={16} />
                Destination Account
              </span>
              <Link
                href={`/accounts/${transaction.destinationAccount.id}`}
                className="col-span-2 text-sm font-semibold text-blue-600 hover:underline"
              >
                {transaction.destinationAccount.name}
              </Link>
            </div>
          )}

          {transaction.category && (
            <div className="py-4 grid grid-cols-3 gap-4">
              <span className="text-sm text-slate-400 flex items-center gap-2 font-medium">
                <Layers size={16} />
                Category
              </span>
              <Link
                href={`/categories/${transaction.category.id}`}
                className="col-span-2 text-sm font-semibold text-blue-600 hover:underline"
              >
                {transaction.category.name}
              </Link>
            </div>
          )}

          {transaction.person && (
            <div className="py-4 grid grid-cols-3 gap-4">
              <span className="text-sm text-slate-400 flex items-center gap-2 font-medium">
                <User size={16} />
                Ledger Person
              </span>
              <Link
                href={`/persons/${transaction.person.id}`}
                className="col-span-2 text-sm font-semibold text-blue-600 hover:underline"
              >
                {transaction.person.name}
              </Link>
            </div>
          )}

          {transaction.description && (
            <div className="py-4 grid grid-cols-3 gap-4">
              <span className="text-sm text-slate-400 flex items-center gap-2 font-medium">
                <Info size={16} />
                Description
              </span>
              <span className="col-span-2 text-sm text-slate-700 whitespace-pre-wrap">
                {transaction.description}
              </span>
            </div>
          )}

          {transaction.transactionTags &&
            transaction.transactionTags.length > 0 && (
              <div className="py-4 grid grid-cols-3 gap-4">
                <span className="text-sm text-slate-400 flex items-center gap-2 font-medium">
                  <TagIcon size={16} />
                  Tags
                </span>
                <div className="col-span-2 flex flex-wrap gap-1.5">
                  {transaction.transactionTags.map((tTag) => (
                    <Link key={tTag.tagId} href={`/tags/${tTag.tagId}`}>
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer transition-colors">
                        #{tTag.tag?.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

          {transaction.attachments && transaction.attachments.length > 0 && (
            <div className="py-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <span className="text-sm text-slate-400 flex items-center gap-2 font-medium">
                <Paperclip size={16} />
                Attachments
              </span>
              <div className="col-span-1 sm:col-span-2 space-y-3">
                {transaction.attachments.map((att) => {
                  const image = isImage(att.fileUrl);
                  return (
                    <div key={att.id} className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md">
                      {image && (
                        <div className="aspect-video w-full overflow-hidden bg-slate-100">
                          <img 
                            src={att.fileUrl} 
                            alt={att.fileName} 
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                      )}
                      <div className="flex items-center justify-between p-3">
                        <div className="flex items-center gap-3 truncate">
                          {!image && (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                              <Paperclip size={18} />
                            </div>
                          )}
                          <div className="truncate">
                            <p className="truncate text-sm font-semibold text-slate-900">{att.fileName}</p>
                            <p className="text-[10px] font-medium text-slate-400 uppercase tracking-tight">
                              {att.fileUrl.split('.').pop()?.toUpperCase() || 'FILE'}
                            </p>
                          </div>
                        </div>
                        <a
                          href={att.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex h-9 items-center gap-1.5 rounded-lg bg-blue-50 px-3 text-xs font-bold text-blue-600 transition-colors hover:bg-blue-100"
                        >
                          <ExternalLink size={14} />
                          <span>View Full</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-xl p-6 animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-semibold text-slate-900">
              Delete Transaction
            </h3>
            <p className="text-sm text-slate-500 mt-2">
              Are you sure you want to delete this transaction? This will
              reverse any ledger impacts and remove the record permanently.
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
                {loading ? "Deleting..." : "Delete Transaction"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
