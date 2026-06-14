"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Users, Trash2, Pencil, MoreVertical } from "lucide-react";
import { deletePersonAction } from "@/features/persons/actions";
import { formatCurrency, cn } from "@/lib/utils";
import Link from "next/link";
import { useState } from "react";

import { Person } from "@/types";

const USER_ID = "default-user-id";

export default function PersonsPage({
  persons,
  balances,
}: {
  persons: Person[];
  balances: { receivable: number; payable: number; net: number }[];
}) {
  const [loading, setLoading] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    setConfirmDeleteId(id);
  };

  const executeDelete = async (id: string) => {
    setConfirmDeleteId(null);
    setLoading(id);
    await deletePersonAction(id, USER_ID);
    setLoading(null);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Person Ledger
          </h1>
          <p className="text-slate-500">
            Track money given to and taken from people.
          </p>
        </div>
        <Link href="/persons/new">
          <Button className="flex gap-2 min-h-11">
            <Plus size={18} />
            Add Person
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {persons.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white rounded-xl border border-dashed text-slate-500">
            No persons in ledger.
          </div>
        ) : (
          persons.map((person, index) => {
            const balance = balances[index];
            const isMenuOpen = openMenuId === person.id;
            return (
              <div key={person.id} className="relative group">
                <Link href={`/persons/${person.id}`} className="block">
                  <Card className="border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 transition-all cursor-pointer">
                    <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-row items-center justify-between space-y-0 p-4 pr-14">
                      <CardTitle className="text-base font-semibold flex items-center gap-2 text-slate-900 truncate">
                        <Users size={18} className="text-slate-400 shrink-0" />
                        {person.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                            Receivable
                          </p>
                          <p className="text-base sm:text-lg font-bold text-emerald-600 truncate">
                            {formatCurrency(balance.receivable)}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                            Payable
                          </p>
                          <p className="text-base sm:text-lg font-bold text-rose-600 truncate">
                            {formatCurrency(balance.payable)}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                        <span className="text-xs text-slate-500 font-medium">
                          Net Position
                        </span>
                        <span
                          className={cn(
                            "font-bold text-sm sm:text-base truncate max-w-[60%]",
                            balance.net > 0
                              ? "text-emerald-600"
                              : balance.net < 0
                                ? "text-rose-600"
                                : "text-slate-500",
                          )}
                        >
                          {balance.net > 0 ? "+" : ""}
                          {formatCurrency(balance.net)}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>

                {/* Overflow Menu */}
                <div className="absolute right-2 top-2.5 z-10 flex items-center">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setOpenMenuId(isMenuOpen ? null : person.id);
                    }}
                    aria-label="Person options"
                    className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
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
                        className="absolute right-2 top-10 w-48 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-45 animate-in fade-in slide-in-from-top-1 duration-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                        }}
                      >
                        <Link
                          href={`/persons/${person.id}/edit`}
                          className="w-full"
                        >
                          <button
                            className="w-full text-left px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2 border-b border-slate-100"
                            onClick={() => setOpenMenuId(null)}
                          >
                            <Pencil size={14} className="text-slate-400" />
                            Edit Person
                          </button>
                        </Link>
                        <button
                          onClick={() => {
                            setOpenMenuId(null);
                            handleDelete(person.id);
                          }}
                          disabled={loading === person.id}
                          className="w-full text-left px-4 py-3 text-sm text-rose-600 hover:bg-rose-50/50 flex items-center gap-2 disabled:opacity-50"
                        >
                          <Trash2 size={14} className="text-rose-400" />
                          Delete Person
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-xl p-6 animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-semibold text-slate-900">
              Delete Person
            </h3>
            <p className="text-sm text-slate-500 mt-2">
              Are you sure you want to delete this person? This will affect
              historical logs and ledger position balance calculations. This
              action cannot be undone.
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
                onClick={() => executeDelete(confirmDeleteId)}
                className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 border-0 min-h-11"
              >
                Delete Person
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
