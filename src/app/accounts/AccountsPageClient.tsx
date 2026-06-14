"use client";

import { formatCurrency, formatDate, cn } from "@/lib/utils";
import {
  Building2,
  CreditCard,
  Trash2,
  Plus,
  Wallet,
  ReceiptIndianRupee,
  Pencil,
  MoreVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { deleteAccountAction } from "@/features/accounts/actions";
import Link from "next/link";
import { useState } from "react";

import { AccountWithDetails } from "@/types";

const USER_ID = "default-user-id";

export default function AccountsPageClient({
  bankAccounts,
  creditCards,
  otherAccounts,
}: {
  bankAccounts: AccountWithDetails[];
  creditCards: AccountWithDetails[];
  otherAccounts: AccountWithDetails[];
}) {
  const [loading, setLoading] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    setConfirmDeleteId(id);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-24 px-4 sm:px-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Accounts
          </h1>
          <p className="text-slate-500">
            Manage your bank accounts, credit cards, and cash wallets.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/transactions/new">
            <Button variant="outline" className="flex gap-2 min-h-11">
              <ReceiptIndianRupee size={18} />
              Add Transaction
            </Button>
          </Link>
          <Link href="/accounts/new">
            <Button className="flex gap-2 min-h-11">
              <Plus size={18} />
              Add Account
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
        {/* Bank Accounts */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Building2 size={20} className="text-slate-400" />
            Bank Accounts
          </h2>
          <div className="grid gap-4">
            {bankAccounts.length === 0 ? (
              <EmptyState message="No bank accounts added yet." />
            ) : (
              bankAccounts.map((a) => (
                <BankAccountCard
                  key={a.id}
                  account={a}
                  onDelete={() => handleDelete(a.id)}
                  loading={loading === a.id}
                  openMenuId={openMenuId}
                  setOpenMenuId={setOpenMenuId}
                />
              ))
            )}
          </div>
        </section>

        {/* Credit Cards */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <CreditCard size={20} className="text-slate-400" />
            Credit Cards
          </h2>
          <div className="grid gap-4">
            {creditCards.length === 0 ? (
              <EmptyState message="No credit cards added yet." />
            ) : (
              creditCards.map((a) => (
                <CreditCardAccountCard
                  key={a.id}
                  account={a}
                  onDelete={() => handleDelete(a.id)}
                  loading={loading === a.id}
                  openMenuId={openMenuId}
                  setOpenMenuId={setOpenMenuId}
                />
              ))
            )}
          </div>
        </section>

        {/* Other Accounts (Cash, Wallets, etc.) */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Wallet size={20} className="text-slate-400" />
            Cash & Others
          </h2>
          <div className="grid gap-4">
            {otherAccounts.length === 0 ? (
              <EmptyState message="No other accounts added yet." />
            ) : (
              otherAccounts.map((a) => (
                <AccountCard
                  key={a.id}
                  id={a.id}
                  name={a.name}
                  subtext={a.type?.name}
                  type={a.type?.name || "Other"}
                  details={formatCurrency((a as any).currentBalance ?? 0)}
                  onDelete={() => handleDelete(a.id)}
                  loading={loading === a.id}
                  openMenuId={openMenuId}
                  setOpenMenuId={setOpenMenuId}
                />
              ))
            )}
          </div>
        </section>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-xl p-6 animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-semibold text-slate-900">
              Delete Account
            </h3>
            <p className="text-sm text-slate-500 mt-2">
              Are you sure you want to delete this account? All associated
              transactions will be deleted. This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <Button
                variant="outline"
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 min-h-11"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={async () => {
                  const id = confirmDeleteId;
                  setConfirmDeleteId(null);
                  setLoading(id);
                  await deleteAccountAction(id, USER_ID);
                  setLoading(null);
                }}
                disabled={loading === confirmDeleteId}
                className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 border-0 min-h-11"
              >
                {loading === confirmDeleteId ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AccountCard({
  id,
  name,
  subtext,
  type,
  details,
  onDelete,
  loading,
  openMenuId,
  setOpenMenuId,
}: {
  id: string;
  name: string;
  subtext?: string;
  type: string;
  details?: string;
  onDelete: () => void;
  loading: boolean;
  openMenuId: string | null;
  setOpenMenuId: (id: string | null) => void;
}) {
  const isMenuOpen = openMenuId === id;

  return (
    <div className="relative group">
      <Link href={`/accounts/${id}`} className="block">
        <Card className="border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 transition-all cursor-pointer">
          <CardContent className="p-4 flex items-center justify-between min-h-18">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                {type === "Bank" ? (
                  <Building2 size={20} />
                ) : type === "Credit Card" ? (
                  <CreditCard size={20} />
                ) : (
                  <Wallet size={20} />
                )}
              </div>
              <div className="min-w-0 flex-1 pr-10 sm:pr-0">
                <div className="font-semibold text-slate-900 truncate text-sm sm:text-base">
                  {name}
                </div>
                <div className="text-xs text-slate-500 truncate mt-0.5">
                  {subtext}
                </div>

                {/* Mobile-only tags/details badges */}
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5 sm:hidden">
                  {details && (
                    <span className="inline-flex items-center rounded-md bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600 ring-1 ring-inset ring-slate-500/10">
                      {details}
                    </span>
                  )}
                  <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                    {type}
                  </span>
                </div>
              </div>
            </div>

            {/* Desktop-only details view */}
            <div className="hidden sm:flex items-center gap-4 shrink-0 pr-10">
              <div className="text-right">
                <div className="text-sm font-medium text-slate-700">
                  {details || "—"}
                </div>
                <div className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">
                  {type}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>

      {/* Three-dot overflow menu (absolute layout to prevent nested interactive tag issues) */}
      <div className="absolute right-2 top-3.5 z-10 flex items-center">
        <button
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            setOpenMenuId(isMenuOpen ? null : id);
          }}
          aria-label="Account options"
          className="w-11 h-11 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
        >
          <MoreVertical size={20} />
        </button>

        {isMenuOpen && (
          <>
            {/* Overlay backdrop to close when clicked outside */}
            <div
              className="fixed inset-0 z-30 cursor-default"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                setOpenMenuId(null);
              }}
            />

            <div
              className="absolute right-2 top-11 w-48 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-40 animate-in fade-in slide-in-from-top-1 duration-100"
              onClick={(e) => {
                // Prevent click inside menu from triggering card navigation
                e.stopPropagation();
                e.preventDefault();
              }}
            >
              <Link href={`/accounts/${id}/edit`} className="w-full">
                <button
                  className="w-full text-left px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2 border-b border-slate-100"
                  onClick={() => setOpenMenuId(null)}
                >
                  <Pencil size={14} className="text-slate-400" />
                  Edit Account
                </button>
              </Link>
              <button
                onClick={() => {
                  setOpenMenuId(null);
                  onDelete();
                }}
                disabled={loading}
                className="w-full text-left px-4 py-3 text-sm text-rose-600 hover:bg-rose-50/50 flex items-center gap-2 disabled:opacity-50"
              >
                <Trash2 size={14} className="text-rose-400" />
                Delete Account
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function BankAccountCard({
  account,
  onDelete,
  loading,
  openMenuId,
  setOpenMenuId,
}: {
  account: AccountWithDetails & { currentBalance?: number };
  onDelete: () => void;
  loading: boolean;
  openMenuId: string | null;
  setOpenMenuId: (id: string | null) => void;
}) {
  const isMenuOpen = openMenuId === account.id;
  const currentBalance = account.currentBalance ?? 0;
  const mab = parseFloat(account.bankAccount?.minAverageBalance || "0");
  const usableBalance = currentBalance - mab;
  const maskAccountNumber = (num: string) => num.length > 4 ? `•••• ${num.slice(-4)}` : num;

  return (
    <div className="relative group">
      <Link href={`/transactions?account=${account.id}`} className="block">
        <Card className="border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 transition-all cursor-pointer">
          <CardContent className="p-5 flex flex-col justify-between min-h-36">
            <div className="flex items-start justify-between min-w-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 shrink-0">
                  <Building2 size={20} />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 truncate text-sm sm:text-base">
                    {account.name}
                  </div>
                  <div className="text-xs text-slate-500 truncate mt-0.5">
                    {account.bankAccount?.bankName} • {maskAccountNumber(account.bankAccount?.accountNumber || "")}
                  </div>
                </div>
              </div>
              <div className="w-8" />
            </div>

            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-100 text-xs">
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Usable Bal</p>
                <p className="font-semibold text-emerald-600 truncate">{formatCurrency(usableBalance)}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Current Bal</p>
                <p className="font-medium text-slate-700 truncate">{formatCurrency(currentBalance)}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">MAB Required</p>
                <p className="font-medium text-slate-500 truncate">{formatCurrency(mab)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>

      <div className="absolute right-2 top-3.5 z-10 flex items-center">
        <button
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            setOpenMenuId(isMenuOpen ? null : account.id);
          }}
          aria-label="Account options"
          className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
        >
          <MoreVertical size={18} />
        </button>

        {isMenuOpen && (
          <>
            <div
              className="fixed inset-0 z-30 cursor-default"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                setOpenMenuId(null);
              }}
            />
            <div
              className="absolute right-2 top-9 w-42 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-40 animate-in fade-in slide-in-from-top-1 duration-100"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
              }}
            >
              <Link href={`/accounts/${account.id}/edit`} className="w-full">
                <button
                  className="w-full text-left px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 border-b border-slate-100"
                  onClick={() => setOpenMenuId(null)}
                >
                  <Pencil size={12} className="text-slate-400" />
                  Edit Account
                </button>
              </Link>
              <button
                onClick={() => {
                  setOpenMenuId(null);
                  onDelete();
                }}
                disabled={loading}
                className="w-full text-left px-4 py-2.5 text-xs text-rose-600 hover:bg-rose-50/50 flex items-center gap-2 disabled:opacity-50"
              >
                <Trash2 size={12} className="text-rose-400" />
                Delete Account
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function CreditCardAccountCard({
  account,
  onDelete,
  loading,
  openMenuId,
  setOpenMenuId,
}: {
  account: AccountWithDetails & { stats?: any };
  onDelete: () => void;
  loading: boolean;
  openMenuId: string | null;
  setOpenMenuId: (id: string | null) => void;
}) {
  const isMenuOpen = openMenuId === account.id;
  const stats = account.stats || {
    outstandingAmount: 0,
    utilization: 0,
    dueDate: new Date(),
    creditLimit: parseFloat(account.creditCard?.creditLimit || "0"),
    cycleDaysLeft: 0,
    dueDaysLeft: 0,
    currentCycleSpending: 0,
    currentCycle: { start: new Date(), end: new Date() },
  };

  const cycleStart = stats.currentCycle?.start ? new Date(stats.currentCycle.start) : new Date();
  const cycleEnd = stats.currentCycle?.end ? new Date(stats.currentCycle.end) : new Date();

  // Due date countdown message
  const getDueDaysMessage = (days: number) => {
    if (days > 0) return `Due In ${days} Days`;
    if (days === 0) return "Due Today";
    return `Overdue by ${Math.abs(days)} Days`;
  };

  // Avoid duplicate values if they represent the same amount
  const hasMultipleAmounts = Math.abs(stats.outstandingAmount - stats.currentCycleSpending) > 0.01;

  return (
    <div className="relative group">
      <Link href={`/transactions?account=${account.id}&cycle=current`} className="block">
        <Card className="border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 transition-all cursor-pointer shadow-sm">
          <CardContent className="p-5 flex flex-col gap-4">
            {/* Header: Bank & Card Name */}
            <div className="flex items-start justify-between min-w-0">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center text-rose-500 shrink-0">
                  <CreditCard size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-slate-900 truncate text-sm sm:text-base">
                    {account.creditCard?.cardName || account.name}
                  </div>
                  <div className="text-xs text-slate-500 truncate mt-0.5 font-medium">
                    {account.creditCard?.bankName} •••• {account.creditCard?.lastFourDigits}
                  </div>
                </div>
              </div>
              <div className="w-8" />
            </div>

            {/* Current Billing Cycle & Days Left */}
            <div className="bg-slate-50 rounded-xl p-3 flex justify-between items-center text-xs">
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-0.5">Current Cycle</p>
                <p className="font-semibold text-slate-700">
                  {formatDate(cycleStart)} → {formatDate(cycleEnd)}
                </p>
              </div>
              <div className="bg-blue-50 text-blue-700 px-2 py-1 rounded-lg font-bold text-[10px] tracking-wide uppercase shrink-0">
                {stats.cycleDaysLeft} Days Left
              </div>
            </div>

            {/* Spend Statistics */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Current Spend</p>
                <p className="text-base font-bold text-slate-900">{formatCurrency(stats.currentCycleSpending)}</p>
              </div>

              {hasMultipleAmounts && (
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Outstanding</p>
                  <p className="text-base font-bold text-rose-600">{formatCurrency(stats.outstandingAmount)}</p>
                </div>
              )}
            </div>

            {/* Due Date & Countdown */}
            {stats.outstandingAmount > 0 && (
              <div className="flex justify-between items-center py-2 px-3 rounded-lg border border-slate-100 bg-white shadow-sm text-xs">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Due Date</span>
                  <span className="font-medium text-slate-600">{formatDate(new Date(stats.dueDate))}</span>
                </div>
                <span className={cn(
                  "font-bold text-[11px] px-2 py-0.5 rounded-full shrink-0",
                  stats.dueDaysLeft < 0 ? "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/10" :
                  stats.dueDaysLeft <= 5 ? "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/10" :
                  "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/10"
                )}>
                  {getDueDaysMessage(stats.dueDaysLeft)}
                </span>
              </div>
            )}

            {/* Utilization Bar */}
            <div className="pt-2">
              <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
                <span>Utilization</span>
                <span className={cn(
                  "font-extrabold",
                  stats.utilization > 80 ? "text-rose-600" :
                  stats.utilization > 50 ? "text-amber-600" :
                  "text-emerald-600"
                )}>
                  {stats.utilization.toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div 
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-500",
                    stats.utilization > 80 ? "bg-rose-500" :
                    stats.utilization > 50 ? "bg-amber-500" :
                    "bg-emerald-500"
                  )}
                  style={{ width: `${Math.min(100, stats.utilization)}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>

      {/* Overflow Menu */}
      <div className="absolute right-2 top-3.5 z-10 flex items-center">
        <button
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            setOpenMenuId(isMenuOpen ? null : account.id);
          }}
          aria-label="Account options"
          className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
        >
          <MoreVertical size={18} />
        </button>

        {isMenuOpen && (
          <>
            <div
              className="fixed inset-0 z-30 cursor-default"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                setOpenMenuId(null);
              }}
            />
            <div
              className="absolute right-2 top-9 w-42 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-40 animate-in fade-in slide-in-from-top-1 duration-100"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
              }}
            >
              <Link href={`/accounts/${account.id}/edit`} className="w-full">
                <button
                  className="w-full text-left px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 border-b border-slate-100"
                  onClick={() => setOpenMenuId(null)}
                >
                  <Pencil size={12} className="text-slate-400" />
                  Edit Card
                </button>
              </Link>
              <button
                onClick={() => {
                  setOpenMenuId(null);
                  onDelete();
                }}
                disabled={loading}
                className="w-full text-left px-4 py-2.5 text-xs text-rose-600 hover:bg-rose-50/50 flex items-center gap-2 disabled:opacity-50"
              >
                <Trash2 size={12} className="text-rose-400" />
                Delete Card
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="p-8 rounded-xl border border-dashed border-slate-200 text-center text-slate-500 bg-white">
      {message}
    </div>
  );
}
