"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TransactionList } from "@/components/TransactionList";
import { ReceiptIndianRupee, Calendar, X, ArrowLeft } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";
import { AccountWithDetails, TransactionWithDetails } from "@/types";

interface BillingCycle {
  id: string;
  cycleStartDate: string | Date;
  cycleEndDate: string | Date;
  statementDate: string | Date;
  dueDate: string | Date;
  closingBalance: string;
  status: string;
}

export default function TransactionsPageClient({
  transactions,
  totalCount,
  sumAmount,
  account,
  cycles = [],
  selectedCycleId,
}: {
  transactions: TransactionWithDetails[];
  totalCount: number;
  sumAmount: number;
  account?: AccountWithDetails | null;
  cycles?: BillingCycle[];
  selectedCycleId?: string | null;
}) {
  const router = useRouter();

  // Find the selected cycle details
  const selectedCycle = cycles.find((c) => c.id === selectedCycleId);
  const isCreditCard = !!account?.creditCard;

  const handleCycleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === "current") {
      router.push(`/transactions?account=${account?.id}&cycle=current`);
    } else {
      router.push(`/transactions?account=${account?.id}&cycle=${val}`);
    }
  };

  // Check if a cycle is current (today falls within start/end)
  const isCycleCurrent = (cycle: BillingCycle) => {
    const today = new Date();
    const start = new Date(cycle.cycleStartDate);
    const end = new Date(cycle.cycleEndDate);
    return today >= start && today <= end;
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/accounts"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors uppercase tracking-wider mb-2"
          >
            <ArrowLeft size={14} />
            Back to Accounts
          </Link>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Transactions</h1>
          <p className="text-slate-500">History of all your financial movements.</p>
        </div>

        {/* Filter Badges & Reset */}
        {account && (
          <div className="flex items-center gap-2 self-start sm:self-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-700/10 shadow-sm">
              Filter: {account.name}
              <button
                onClick={() => router.push("/transactions")}
                className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-blue-100 text-blue-500 transition-colors"
                title="Clear filter"
              >
                <X size={12} strokeWidth={2.5} />
              </button>
            </span>
          </div>
        )}
      </div>

      {/* Credit Card Billing Cycle Selector Row */}
      {isCreditCard && cycles.length > 0 && (
        <Card className="border-slate-200 bg-slate-50/50 shadow-sm">
          <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                <Calendar size={20} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Statement Period</p>
                <p className="font-semibold text-slate-700 text-sm">
                  {selectedCycle
                    ? `${formatDate(new Date(selectedCycle.cycleStartDate))} → ${formatDate(new Date(selectedCycle.cycleEndDate))}`
                    : "Select Cycle"}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <label className="text-xs font-semibold text-slate-500 self-center hidden sm:block">
                Billing Cycle:
              </label>
              <select
                value={selectedCycleId || "current"}
                onChange={handleCycleChange}
                className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 min-h-10 cursor-pointer"
              >
                {cycles.map((c, i) => {
                  const isCurrent = isCycleCurrent(c);
                  const dateStr = `${formatDate(new Date(c.cycleStartDate))} → ${formatDate(new Date(c.cycleEndDate))}`;
                  return (
                    <option key={c.id} value={isCurrent ? "current" : c.id}>
                      {isCurrent ? `Current Cycle (${dateStr})` : `Previous Cycle (${dateStr})`}
                    </option>
                  );
                })}
              </select>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Transactions Table Card */}
      <Card className="border-slate-200 overflow-hidden shadow-sm">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-row items-center justify-between py-5 px-6">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <ReceiptIndianRupee size={20} className="text-slate-400" />
            {isCreditCard
              ? "Cycle Transactions"
              : account
                ? "Account Transactions"
                : "All Transactions"}
          </CardTitle>
          <div className="text-xs sm:text-sm font-semibold text-slate-500">
            {totalCount} items • Total: {formatCurrency(sumAmount)}
          </div>
        </CardHeader>
        <CardContent className="p-0 sm:p-4">
          <TransactionList transactions={transactions} />
        </CardContent>
      </Card>
    </div>
  );
}
