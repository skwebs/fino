"use client";

import { formatCurrency } from "@/lib/utils";
import {
  Building2,
  CreditCard,
  Trash2,
  Plus,
  Wallet,
  ReceiptIndianRupee,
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
  otherAccounts
}: { 
  bankAccounts: AccountWithDetails[], 
  creditCards: AccountWithDetails[],
  otherAccounts: AccountWithDetails[]
}) {
  const [loading, setLoading] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (
      !confirm(
        "Are you sure you want to delete this account? All associated transactions will be affected.",
      )
    )
      return;
    setLoading(id);
    await deleteAccountAction(id, USER_ID);
    setLoading(null);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-24">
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
            <Button variant="outline" className="flex gap-2">
              <ReceiptIndianRupee size={18} />
              Add Transaction
            </Button>
          </Link>
          <Link href="/accounts/new">
            <Button className="flex gap-2">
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
                <AccountCard
                  key={a.id}
                  id={a.id}
                  name={a.name}
                  subtext={a.bankAccount?.bankName}
                  type="Bank"
                  details={`Acc: ${a.bankAccount?.accountNumber}`}
                  onDelete={() => handleDelete(a.id)}
                  loading={loading === a.id}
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
                <AccountCard
                  key={a.id}
                  id={a.id}
                  name={a.name}
                  subtext={a.creditCard?.bankName}
                  type="Credit Card"
                  details={`Limit: ${formatCurrency(a.creditCard?.creditLimit || "0")}`}
                  onDelete={() => handleDelete(a.id)}
                  loading={loading === a.id}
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
                  onDelete={() => handleDelete(a.id)}
                  loading={loading === a.id}
                />
              ))
            )}
          </div>
        </section>
      </div>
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
}: {
  id: string;
  name: string;
  subtext?: string;
  type: string;
  details?: string;
  onDelete: () => void;
  loading: boolean;
}) {
  return (
    <Card className="border-slate-200 hover:border-slate-300 transition-colors">
      <CardContent className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
            {type === "Bank" ? (
              <Building2 size={20} />
            ) : type === "Credit Card" ? (
              <CreditCard size={20} />
            ) : (
              <Wallet size={20} />
            )}
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-slate-900 truncate">{name}</div>
            <div className="text-xs text-slate-500 truncate">{subtext}</div>
          </div>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-medium text-slate-700">{details}</div>
            <div className="text-[10px] uppercase text-slate-400 font-bold">
              {type}
            </div>
          </div>
          <button
            onClick={onDelete}
            disabled={loading}
            className="p-2 text-slate-400 hover:text-rose-600 transition-colors disabled:opacity-50"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="p-8 rounded-xl border border-dashed border-slate-200 text-center text-slate-500 bg-white">
      {message}
    </div>
  );
}
