"use client";

import { PersonRepository } from "@/repositories/person.repository";
import { PersonService } from "@/services/person.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Users, Trash2 } from "lucide-react";
import { deletePersonAction } from "@/features/persons/actions";
import { formatCurrency, cn } from "@/lib/utils";
import Link from "next/link";
import { useState } from "react";

import { Person } from "@/types";

const USER_ID = "default-user-id";

export default function PersonsPage({ persons, balances }: { persons: Person[], balances: { receivable: number, payable: number, net: number }[] }) {
  const [loading, setLoading] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this person? History will be affected.")) return;
    setLoading(id);
    await deletePersonAction(id, USER_ID);
    setLoading(null);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Person Ledger</h1>
          <p className="text-slate-500">Track money given to and taken from people.</p>
        </div>
        <Link href="/persons/new">
          <Button className="flex gap-2">
            <Plus size={18} />
            Add Person
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {persons.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white rounded-xl border border-dashed text-slate-500">
            No persons in ledger.
          </div>
        ) : (
          persons.map((person, index) => {
            const balance = balances[index];
            return (
              <Card key={person.id} className="border-slate-200">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-row items-center justify-between space-y-0">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Users size={18} className="text-slate-400" />
                    {person.name}
                  </CardTitle>
                  <button 
                    onClick={() => handleDelete(person.id)}
                    disabled={loading === person.id}
                    className="p-1 text-slate-400 hover:text-rose-600 transition-colors disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Receivable</p>
                      <p className="text-lg font-bold text-emerald-600">{formatCurrency(balance.receivable)}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Payable</p>
                      <p className="text-lg font-bold text-rose-600">{formatCurrency(balance.payable)}</p>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-xs text-slate-500">Net Position</span>
                    <span className={cn(
                      "font-bold",
                      balance.net > 0 ? "text-emerald-600" : balance.net < 0 ? "text-rose-600" : "text-slate-500"
                    )}>
                      {balance.net > 0 ? "+" : ""}{formatCurrency(balance.net)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
