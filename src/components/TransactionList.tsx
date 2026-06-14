"use client";

import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { ReceiptIndianRupee, Trash2 } from "lucide-react";
import { deleteTransactionAction } from "@/features/transactions/actions";
import { useState } from "react";
import { TransactionWithDetails } from "@/types";

const USER_ID = "default-user-id";

export function TransactionList({ transactions }: { transactions: TransactionWithDetails[] }) {
  const [loading, setLoading] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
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
        <div key={t.id} className="py-4 flex items-center justify-between hover:bg-slate-50 transition-colors px-2 rounded-lg">
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center",
              t.type === 'income' ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-600"
            )}>
              <TransactionIcon />
            </div>
            <div>
              <div className="font-medium text-slate-900">{t.description || t.category?.name || "Transaction"}</div>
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
              onClick={() => handleDelete(t.id)}
              disabled={loading === t.id}
              className="p-2 text-slate-400 hover:text-rose-600 transition-colors disabled:opacity-50"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function TransactionIcon() {
  return <ReceiptIndianRupee size={20} />;
}
