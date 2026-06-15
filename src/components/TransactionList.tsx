"use client";

import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { ReceiptIndianRupee, Trash2, Paperclip } from "lucide-react";
import { deleteTransactionAction } from "@/features/transactions/actions";
import { useState } from "react";
import { TransactionWithDetails } from "@/types";
import Link from "next/link";

const USER_ID = "default-user-id";

export function TransactionList({ transactions }: { transactions: TransactionWithDetails[] }) {
  const [loading, setLoading] = useState<string | null>(null);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this transaction?")) return;
    setLoading(id);
    await deleteTransactionAction(id, USER_ID);
    setLoading(null);
  };

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-slate-500">
        <ReceiptIndianRupee size={48} className="mb-4 opacity-20" />
        <p>No transactions found.</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-slate-100">
      {transactions.map((t) => (
        <Link 
          key={t.id} 
          href={`/transactions/${t.id}`}
          className="py-4 flex items-center justify-between hover:bg-slate-50 transition-colors px-2 rounded-lg group"
        >
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center transition-transform group-hover:scale-110",
              t.type === 'income' ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-600"
            )}>
              <TransactionIcon />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <div className="font-medium text-slate-900">{t.description || t.category?.name || "Transaction"}</div>
                {t.attachments && t.attachments.length > 0 && (
                  <Paperclip size={12} className="text-blue-500 shrink-0" />
                )}
              </div>
              <div className="text-sm text-slate-500">{formatDate(new Date(t.date))} • {t.sourceAccount?.name || t.type}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className={cn(
              "font-semibold",
              t.type === 'income' ? "text-emerald-600" : "text-slate-900"
            )}>
              {t.type === 'income' ? "+" : "-"}{formatCurrency(t.amount)}
            </div>
            <button 
              onClick={(e) => handleDelete(e, t.id)}
              disabled={loading === t.id}
              className="p-2 text-slate-400 hover:text-rose-600 transition-colors disabled:opacity-50"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </Link>
      ))}
    </div>
  );
}

function TransactionIcon() {
  return <ReceiptIndianRupee size={20} />;
}
