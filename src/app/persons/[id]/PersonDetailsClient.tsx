"use client";

import { formatCurrency, formatDate, cn } from "@/lib/utils";
import {
  Users,
  Pencil,
  Trash2,
  ArrowLeft,
  Calendar,
  IndianRupee,
  Activity,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { deletePersonAction } from "@/features/persons/actions";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TransactionList } from "@/components/TransactionList";
import { Person, TransactionWithDetails } from "@/types";

const USER_ID = "default-user-id";

interface Balance {
  receivable: number;
  payable: number;
  net: number;
}

export default function PersonDetailsClient({
  person,
  transactions,
  totalCount,
  balance,
}: {
  person: Person;
  transactions: TransactionWithDetails[];
  totalCount: number;
  sumAmount: number;
  balance: Balance;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    const res = await deletePersonAction(person.id, USER_ID);
    setLoading(false);
    if (res?.success) {
      router.push("/persons");
      router.refresh();
    } else {
      alert("Failed to delete person");
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-24 px-4 sm:px-6">
      {/* Back button and main header */}
      <div className="flex flex-col gap-4">
        <div>
          <Link
            href="/persons"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors min-h-11 px-2 -ml-2 rounded-lg hover:bg-slate-100/50"
          >
            <ArrowLeft size={16} />
            Back to Ledger
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600 shrink-0 shadow-sm border border-slate-200/60">
              <Users size={24} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {person.name}
              </h1>
              <p className="text-sm text-slate-500 flex items-center gap-2 mt-0.5">
                <span className="font-semibold text-slate-700">
                  Ledger Profile
                </span>
                {person.phoneNumber && (
                  <>
                    <span className="text-slate-300">•</span>
                    <span className="flex items-center gap-1">
                      <Phone size={12} className="text-slate-400" />
                      {person.phoneNumber}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href={`/persons/${person.id}/edit`}>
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
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Outstanding Receivable
            </p>
            <h3 className="text-2xl font-bold text-emerald-600 mt-2">
              {formatCurrency(balance.receivable)}
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-4">
            Money lent to this person that is yet to be paid back
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Outstanding Payable
            </p>
            <h3 className="text-2xl font-bold text-rose-600 mt-2">
              {formatCurrency(balance.payable)}
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-4">
            Money borrowed from this person that you owe
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Net Position
            </p>
            <h3
              className={cn(
                "text-2xl font-bold mt-2",
                balance.net > 0
                  ? "text-emerald-600"
                  : balance.net < 0
                    ? "text-rose-600"
                    : "text-slate-600",
              )}
            >
              {balance.net > 0 ? "+" : ""}
              {formatCurrency(balance.net)}
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-4">
            {balance.net > 0
              ? "Receivable"
              : balance.net < 0
                ? "Payable"
                : "Settled position"}
          </p>
        </div>
      </div>

      {/* Person Details & Ledger Activity layout */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left column: Properties card */}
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
                  Name
                </span>
                <span className="text-sm font-semibold text-slate-800">
                  {person.name}
                </span>
              </div>

              {person.phoneNumber && (
                <div>
                  <span className="text-xs text-slate-400 block uppercase font-medium">
                    Phone Number
                  </span>
                  <span className="text-sm font-mono font-semibold text-slate-800">
                    {person.phoneNumber}
                  </span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-400">
                <Calendar size={14} />
                <span>Created {formatDate(new Date(person.createdAt))}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column: Activity */}
        <div className="lg:col-span-2">
          <Card className="border-slate-200 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4 px-6 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <IndianRupee size={18} className="text-slate-400" />
                Ledger History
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
              Delete Person
            </h3>
            <p className="text-sm text-slate-500 mt-2">
              Are you sure you want to delete{" "}
              <strong className="text-slate-900">
                &quot;{person.name}&quot;
              </strong>
              ? This will affect the ledger balance computations and historical
              logs. This action is permanent.
            </p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4-h-11"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleDelete}
                disabled={loading}
                className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 border-0 min-h-11"
              >
                {loading ? "Deleting..." : "Delete Person"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
