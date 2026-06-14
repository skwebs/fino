"use client";

import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Building2,
  CreditCard as CreditCardIcon,
  Wallet,
  Pencil,
  Trash2,
  ArrowLeft,
  Calendar,
  IndianRupee,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { deleteAccountAction } from "@/features/accounts/actions";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TransactionList } from "@/components/TransactionList";
import { AccountWithDetails, TransactionWithDetails } from "@/types";

interface CardStats {
  currentCycle: { start: Date; end: Date };
  currentCycleSpending: number;
  outstandingAmount: number;
  utilization: number;
  lastStatementDate: Date;
  nextStatementDate: Date;
  dueDate: Date;
  creditLimit: number;
}

const USER_ID = "default-user-id";

export default function AccountDetailsClient({
  account,
  transactions,
  totalCount,
  sumAmount,
  cardStats,
}: {
  account: AccountWithDetails;
  transactions: TransactionWithDetails[];
  totalCount: number;
  sumAmount: number;
  cardStats: CardStats | null;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    const res = await deleteAccountAction(account.id, USER_ID);
    setLoading(false);
    if (res?.success) {
      router.push("/accounts");
      router.refresh();
    } else {
      alert("Failed to delete account");
    }
  };

  const typeName = account.bankAccount
    ? "Bank"
    : account.creditCard
      ? "Credit Card"
      : account.type?.name || "Other";

  const currentBalance = (account as any).currentBalance ?? 0;
  const mab = parseFloat(account.bankAccount?.minAverageBalance || "0");
  const usableBalance = currentBalance - mab;

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-24 px-4 sm:px-6">
      {/* Back button and main header */}
      <div className="flex flex-col gap-4">
        <div>
          <Link
            href="/accounts"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors min-h-11 px-2 -ml-2 rounded-lg hover:bg-slate-100/50"
          >
            <ArrowLeft size={16} />
            Back to Accounts
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600 shrink-0 shadow-sm border border-slate-200/60">
              {account.bankAccount ? (
                <Building2 size={24} />
              ) : account.creditCard ? (
                <CreditCardIcon size={24} />
              ) : (
                <Wallet size={24} />
              )}
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {account.name}
              </h1>
              <p className="text-sm text-slate-500 flex items-center gap-2 mt-0.5">
                <span className="font-semibold text-slate-700">{typeName}</span>
                {account.bankAccount?.bankName ||
                account.creditCard?.bankName ? (
                  <>
                    <span className="text-slate-300">•</span>
                    <span>
                      {account.bankAccount?.bankName ||
                        account.creditCard?.bankName}
                    </span>
                  </>
                ) : null}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href={`/accounts/${account.id}/edit`}>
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

      {/* Stats Cards Section */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {account.bankAccount && (
          <>
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Usable Balance
                </p>
                <h3 className="text-2xl font-bold text-slate-900 mt-2">
                  {formatCurrency(usableBalance)}
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-4">
                Available after Minimum Balance of {formatCurrency(mab)}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Current Balance
                </p>
                <h3 className="text-2xl font-bold text-slate-900 mt-2">
                  {formatCurrency(currentBalance)}
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-4">
                Total funds currently in account
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Transactions Count
                </p>
                <h3 className="text-2xl font-bold text-slate-900 mt-2">
                  {totalCount}
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-4">
                Total transactions recorded: {formatCurrency(sumAmount)}
              </p>
            </div>
          </>
        )}

        {account.creditCard && cardStats && (
          <>
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Outstanding Balance
                </p>
                <h3 className="text-2xl font-bold text-rose-600 mt-2">
                  {formatCurrency(cardStats.outstandingAmount)}
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-4">
                Due on {formatDate(new Date(cardStats.dueDate))}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Current Cycle Spending
                </p>
                <h3 className="text-2xl font-bold text-slate-900 mt-2">
                  {formatCurrency(cardStats.currentCycleSpending)}
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-4">
                Billing Cycle: {formatDate(cardStats.currentCycle.start)} to{" "}
                {formatDate(cardStats.currentCycle.end)}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Credit Limit
                    </p>
                    <h3 className="text-2xl font-bold text-slate-900 mt-2">
                      {formatCurrency(cardStats.creditLimit)}
                    </h3>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium mt-1 ${
                      cardStats.utilization > 80 ? "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/10" :
                      cardStats.utilization > 50 ? "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/10" :
                      "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/10"
                    }`}>
                      {cardStats.utilization.toFixed(1)}% Utilized
                    </span>
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3 overflow-hidden">
                  <div 
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      cardStats.utilization > 80 ? "bg-rose-500" :
                      cardStats.utilization > 50 ? "bg-amber-500" :
                      "bg-emerald-500"
                    }`}
                    style={{ width: `${Math.min(100, cardStats.utilization)}%` }}
                  />
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-4">
                Available credit:{" "}
                {formatCurrency(
                  Math.max(0, cardStats.creditLimit - cardStats.outstandingAmount),
                )}
              </p>
            </div>
          </>
        )}

        {!account.bankAccount && !account.creditCard && (
          <>
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Total Transactions
                </p>
                <h3 className="text-2xl font-bold text-slate-900 mt-2">
                  {totalCount}
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-4">
                Number of records for this account
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Net Amount
                </p>
                <h3 className="text-2xl font-bold text-slate-900 mt-2">
                  {formatCurrency(sumAmount)}
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-4">
                Sum total of all account operations
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Account Type
                </p>
                <h3 className="text-2xl font-bold text-slate-900 mt-2">
                  {typeName}
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-4">
                Created on {formatDate(new Date(account.createdAt))}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Account Details & Recent Transactions layout */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left column: Additional details card */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-slate-200 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4 px-6">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Activity size={16} />
                Properties
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <span className="text-xs text-slate-400 block uppercase font-medium">
                  Account Name
                </span>
                <span className="text-sm font-semibold text-slate-800">
                  {account.name}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block uppercase font-medium">
                  Account Type
                </span>
                <span className="text-sm font-semibold text-slate-800">
                  {typeName}
                </span>
              </div>

              {account.bankAccount && (
                <>
                  <div>
                    <span className="text-xs text-slate-400 block uppercase font-medium">
                      Bank Name
                    </span>
                    <span className="text-sm font-semibold text-slate-800">
                      {account.bankAccount.bankName}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block uppercase font-medium">
                      Account Number
                    </span>
                    <span className="text-sm font-mono font-semibold text-slate-800">
                      {account.bankAccount.accountNumber}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block uppercase font-medium">
                      IFSC Code
                    </span>
                    <span className="text-sm font-semibold text-slate-800">
                      {account.bankAccount.ifsc || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block uppercase font-medium">
                      Branch
                    </span>
                    <span className="text-sm font-semibold text-slate-800">
                      {account.bankAccount.branch || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block uppercase font-medium">
                      Min Average Balance
                    </span>
                    <span className="text-sm font-semibold text-slate-800">
                      {formatCurrency(mab)}
                    </span>
                  </div>
                </>
              )}

              {account.creditCard && (
                <>
                  <div>
                    <span className="text-xs text-slate-400 block uppercase font-medium">
                      Bank Name
                    </span>
                    <span className="text-sm font-semibold text-slate-800">
                      {account.creditCard.bankName}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block uppercase font-medium">
                      Card Name
                    </span>
                    <span className="text-sm font-semibold text-slate-800">
                      {account.creditCard.cardName}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block uppercase font-medium">
                      Card Number
                    </span>
                    <span className="text-sm font-mono font-semibold text-slate-800">
                      •••• •••• •••• {account.creditCard.lastFourDigits}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block uppercase font-medium">
                      Billing Day
                    </span>
                    <span className="text-sm font-semibold text-slate-800">
                      {account.creditCard.billingDay}th of each month
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block uppercase font-medium">
                      Grace Period
                    </span>
                    <span className="text-sm font-semibold text-slate-800">
                      {account.creditCard.gracePeriodDays} days
                    </span>
                  </div>
                  {cardStats && (
                    <>
                      <div>
                        <span className="text-xs text-slate-400 block uppercase font-medium">
                          Next Statement Date
                        </span>
                        <span className="text-sm font-semibold text-slate-800">
                          {formatDate(new Date(cardStats.nextStatementDate))}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-400 block uppercase font-medium">
                          Payment Due Date
                        </span>
                        <span className="text-sm font-semibold text-rose-600">
                          {formatDate(new Date(cardStats.dueDate))}
                        </span>
                      </div>
                    </>
                  )}
                </>
              )}

              <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-400">
                <Calendar size={14} />
                <span>Created {formatDate(new Date(account.createdAt))}</span>
              </div>
            </CardContent>
          </Card>

          {account.creditCard && account.creditCard.billingCycles && account.creditCard.billingCycles.length > 0 && (
            <Card className="border-slate-200 shadow-sm overflow-hidden">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4 px-6">
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Calendar size={16} />
                  Historical Statements
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-slate-100">
                {account.creditCard.billingCycles.map((cycle) => (
                  <div key={cycle.id} className="p-4 hover:bg-slate-50/50 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <div className="text-xs font-semibold text-slate-700">
                        Statement: {formatDate(new Date(cycle.statementDate))}
                      </div>
                      <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
                        cycle.status === 'paid' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/10' :
                        cycle.status === 'partially_paid' ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/10' :
                        'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/10'
                      }`}>
                        {cycle.status === 'paid' ? 'Paid' : cycle.status === 'partially_paid' ? 'Partial' : 'Unpaid'}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-500">
                      <div>Due: {formatDate(new Date(cycle.dueDate))}</div>
                      <div className="font-semibold text-slate-900">
                        {formatCurrency(parseFloat(cycle.closingBalance))}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right column: Recent Transactions */}
        <div className="lg:col-span-2">
          <Card className="border-slate-200 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4 px-6 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <IndianRupee size={18} className="text-slate-400" />
                Account Activity
              </CardTitle>
              <div className="text-xs font-semibold text-slate-500 uppercase bg-slate-100 px-2 py-1 rounded">
                {totalCount} Items
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <TransactionList transactions={transactions} />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-xl p-6 animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-semibold text-slate-900">
              Delete Account
            </h3>
            <p className="text-sm text-slate-500 mt-2">
              Are you sure you want to delete{" "}
              <strong className="text-slate-900">
                &quot;{account.name}&quot;
              </strong>
              ? All associated transactions will be deleted. This action is
              permanent and cannot be undone.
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
                {loading ? "Deleting..." : "Delete Account"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
