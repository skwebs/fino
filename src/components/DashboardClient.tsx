"use client";

import React, { useState } from "react";
import { 
  ChevronRight, 
  CreditCard as CreditCardIcon, 
  Building2, 
  Wallet, 
  X,
  History
} from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";
import { SearchableBottomSheet } from "@/components/SearchableBottomSheet";

interface AccountSummary {
  id: string;
  name: string;
  type: string;
  balance: number;
  subtext?: string;
  details?: any;
}

interface DashboardClientProps {
  budget: {
    spent: number;
    limit: number;
    remaining: number;
    daysLeft: number;
    dailySafeSpend: number;
  };
  accounts: AccountSummary[];
  creditCards: AccountSummary[];
}

export function DashboardClient({ budget, accounts, creditCards }: DashboardClientProps) {
  const [activeSheet, setActiveSheet] = useState<"credit-cards" | "bank-accounts" | null>(null);

  const budgetUsedPercent = Math.min(Math.round((budget.spent / budget.limit) * 100), 100);
  const remainingPercent = 100 - budgetUsedPercent;

  const totalBankBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
  const totalCreditOutstanding = creditCards.reduce((sum, card) => sum + card.balance, 0);

  return (
    <div className="space-y-6 pb-24">
      {/* 1. Header */}
      <div className="bg-white px-4 py-4 sticky top-0 z-10 border-b border-slate-100">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
      </div>

      <div className="px-4 space-y-6">
        {/* 2. Monthly Budget Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Monthly Budget</span>
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-slate-500">Balance</span>
              <div className="flex gap-1 items-baseline">
                <span className="text-lg font-bold text-rose-600">{formatCurrency(budget.spent)}</span>
                <span className="text-sm font-medium text-slate-400">/ {formatCurrency(budget.limit)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-rose-500 rounded-full transition-all duration-500" 
                style={{ width: `${budgetUsedPercent}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-bold">
              <span className="text-rose-600">{budgetUsedPercent}% of budget used</span>
              <span className="text-emerald-600">{remainingPercent}% Remaining</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-50">
            <div className="space-y-0.5 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Remaining</span>
              <span className="text-sm font-bold text-emerald-600">{formatCurrency(budget.remaining)}</span>
            </div>
            <div className="space-y-0.5 text-center border-x border-slate-50">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Days Left</span>
              <span className="text-sm font-bold text-slate-700">{budget.daysLeft}</span>
            </div>
            <div className="space-y-0.5 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Daily Safe</span>
              <span className="text-sm font-bold text-blue-600">{formatCurrency(budget.dailySafeSpend)}</span>
            </div>
          </div>
        </div>

        {/* 3. Accounts List */}
        <div className="space-y-1">
          <AccountRow 
            icon={<CreditCardIcon size={20} className="text-slate-400" />}
            label="Credit Card"
            amount={totalCreditOutstanding}
            onClick={() => setActiveSheet("credit-cards")}
            amountColor="text-rose-600"
          />
          <AccountRow 
            icon={<Building2 size={20} className="text-slate-400" />}
            label="Bank Balance"
            amount={totalBankBalance}
            onClick={() => setActiveSheet("bank-accounts")}
            amountColor="text-emerald-600"
          />
        </div>
      </div>

      {/* 4. Bottom Sheets */}
      <DetailsSheet 
        isOpen={activeSheet === "credit-cards"}
        onClose={() => setActiveSheet(null)}
        title="Credit Cards"
        items={creditCards.map(card => ({
          id: card.id,
          name: card.name,
          subtext: card.subtext,
          amount: card.balance,
          color: "text-rose-600"
        }))}
      />

      <DetailsSheet 
        isOpen={activeSheet === "bank-accounts"}
        onClose={() => setActiveSheet(null)}
        title="Bank Accounts"
        items={accounts.map(acc => ({
          id: acc.id,
          name: acc.name,
          subtext: acc.subtext,
          amount: acc.balance,
          color: "text-emerald-600"
        }))}
      />
    </div>
  );
}

function AccountRow({ 
  icon, 
  label, 
  amount, 
  onClick, 
  amountColor 
}: { 
  icon: React.ReactNode; 
  label: string; 
  amount: number; 
  onClick: () => void;
  amountColor?: string;
}) {
  return (
    <button 
      onClick={onClick}
      className="w-full flex items-center justify-between p-4 bg-white active:bg-slate-50 transition-colors border-b border-slate-50 last:border-0 first:rounded-t-2xl last:rounded-b-2xl"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center">
          {icon}
        </div>
        <div className="text-left">
          <div className="text-sm font-semibold text-slate-900">{label}</div>
          <div className={cn("text-xs font-bold", amountColor || "text-slate-500")}>
            {formatCurrency(amount)}
          </div>
        </div>
      </div>
      <ChevronRight size={18} className="text-slate-300" />
    </button>
  );
}

function DetailsSheet({ 
  isOpen, 
  onClose, 
  title, 
  items 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  title: string; 
  items: { id: string, name: string, subtext?: string, amount: number, color?: string }[] 
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 backdrop-blur-sm transition-all duration-300">
      <div className="absolute inset-0 cursor-default" onClick={onClose} />
      
      <div className="relative w-full bg-white rounded-t-[2.5rem] shadow-2xl overflow-hidden max-h-[85dvh] flex flex-col transition-all duration-300 transform translate-y-0">
        <div className="w-12 h-1 bg-slate-100 rounded-full mx-auto mt-4 shrink-0" />
        
        <div className="flex items-center justify-between px-8 pt-6 pb-4 shrink-0">
          <h3 className="text-xl font-bold text-slate-900">{title}</h3>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-8 space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 hover:bg-slate-50 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400">
                  <Wallet size={18} />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{item.name}</div>
                  {item.subtext && <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{item.subtext}</div>}
                </div>
              </div>
              <div className="text-right">
                <div className={cn("text-sm font-bold", item.color || "text-slate-900")}>
                  {formatCurrency(item.amount)}
                </div>
                <div className="flex items-center justify-end gap-1 text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                   <History size={10} />
                   <span>Recent</span>
                </div>
              </div>
            </div>
          ))}
          
          {items.length === 0 && (
            <div className="py-12 text-center text-slate-400 italic text-sm">
              No accounts found in this category.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
