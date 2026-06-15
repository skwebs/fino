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
  History,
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

  const availableLimitPercent = Math.max(0, 100 - stats.utilization);

  return (
    <div className="relative group">
      <Link href={`/transactions?account=${account.id}&cycle=current`} className="block">
        <Card className="border-slate-100 hover:border-slate-200 transition-all cursor-pointer shadow-xs antialiased overflow-hidden">
          <CardContent className="p-3.5 flex flex-col gap-0">
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-rose-50 text-rose-500 shrink-0">
                  <CreditCard size={16} strokeWidth={2.5} />
                </div>
                
                <div className="truncate flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-slate-800 tracking-tight">
                    {account.creditCard?.cardName || account.name}
                  </span>
                  <span className="text-xs text-slate-400 font-mono"> •••• {account.creditCard?.lastFourDigits}</span>
                </div>
              </div>
              <div className="w-8" /> {/* Space for menu button */}
            </div>

            {/* Spend Statistics */}
            <div className="grid grid-cols-2 gap-x-4 mt-3">
              <div>
                <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">Current Spend</span>
                <span className="text-base font-extrabold text-slate-900 block mt-0.5">
                  {formatCurrency(stats.currentCycleSpending)}
                </span>
              </div>
              
              <div className="flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">Available Limit</span>
                  <span className={cn(
                    "text-base font-extrabold block mt-0.5",
                    availableLimitPercent < 20 ? "text-rose-600" : "text-emerald-600"
                  )}>
                    {availableLimitPercent.toFixed(1)}%
                  </span>
                </div>
                
                <div className="w-full bg-slate-100 h-1 rounded-full mt-1.5 overflow-hidden">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all duration-500 ease-out",
                      availableLimitPercent < 20 ? "bg-rose-500" : "bg-emerald-500"
                    )}
                    style={{ width: `${availableLimitPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Cycle Info Footer */}
            <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <div className="flex items-center gap-1.5">
                <History size={14} className="text-slate-400" />
                <span className="truncate">
                  Cycle: <span className="font-semibold text-slate-700">{formatDate(cycleStart)} &rarr; {formatDate(cycleEnd)}</span>
                </span>
              </div>
              
              <span className="bg-blue-50 text-blue-600 font-bold px-2 py-0.5 rounded-md text-[10px] tracking-wide shrink-0 uppercase">
                {stats.cycleDaysLeft} Days Left
              </span>
            </div>
          </CardContent>
        </Card>
      </Link>

      {/* Overflow Menu Button */}
      <div className="absolute right-1 top-2.5 z-10">
        <button
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            setOpenMenuId(isMenuOpen ? null : account.id);
          }}
          aria-label="Account options"
          className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-md transition-colors"
        >
          <MoreVertical size={16} />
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
              className="absolute right-0 top-9 w-40 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-40 animate-in fade-in slide-in-from-top-1 duration-100"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
              }}
            >
              <Link href={`/accounts/${account.id}/edit`} className="w-full">
                <button
                  className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 border-b border-slate-100"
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
                className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50/50 flex items-center gap-2 disabled:opacity-50"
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
