import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AccountService } from "@/services/account.service";
import { TransactionService } from "@/services/transaction.service";
import { PersonService } from "@/services/person.service";
import { CreditCardService } from "@/services/credit-card.service";
import { TransactionRepository } from "@/repositories/transaction.repository";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { Wallet, ArrowUpCircle, ArrowDownCircle, Building2, CreditCard as CreditCardIcon, Plus, Users, ReceiptIndianRupee } from "lucide-react";
import { TransactionList } from "@/components/TransactionList";
import { Button } from "@/components/ui/button";
import Link from "next/link";

import { Person } from "@/types";

const USER_ID = "default-user-id";

export default async function DashboardPage() {
  const accountService = new AccountService();
  const transactionService = new TransactionService();
  const personService = new PersonService();
  const creditCardService = new CreditCardService();
  const transactionRepo = new TransactionRepository();

  const accounts = await accountService.getAccounts(USER_ID);
  const cashFlow = await transactionService.getCashFlowReport(USER_ID, {});
  const recentTransactions = await transactionRepo.findFiltered(USER_ID, {});
  
  const bankAccounts = await Promise.all(
    accounts.filter(a => a.bankAccount).map(async (a) => {
      const balance = await accountService.calculateAccountBalance(USER_ID, a.id);
      return {
        ...a,
        currentBalance: balance,
      };
    })
  );
  const creditCards = accounts.filter(a => a.creditCard);
  const persons = await personService.getPersonRepository().findAllByUserId(USER_ID);

  const totalUsableBalance = bankAccounts.reduce((sum, a) => {
    return sum + accountService.calculateUsableBalance(a.currentBalance, parseFloat(a.bankAccount?.minAverageBalance || "0"));
  }, 0);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Financial Overview</h1>
          <p className="text-slate-500">Track your spending, savings, and debt in one place.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/transactions/new">
            <Button className="flex gap-2">
              <Plus size={18} />
              Add Transaction
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Total Inflow" 
          amount={cashFlow.totalInflow} 
          icon={<ArrowUpCircle className="text-emerald-500" />} 
          description="Money received this month"
        />
        <StatCard 
          title="Total Outflow" 
          amount={cashFlow.totalOutflow} 
          icon={<ArrowDownCircle className="text-rose-500" />} 
          description="Total spending and transfers"
        />
        <StatCard 
          title="Net Cash Flow" 
          amount={cashFlow.netFlow} 
          icon={<Wallet className="text-blue-500" />} 
          description="Difference between In & Out"
        />
        <StatCard 
          title="Usable Balance" 
          amount={totalUsableBalance} 
          icon={<Building2 className="text-amber-500" />} 
          description="Available across all banks"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4 overflow-hidden border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between bg-slate-50/50 border-b border-slate-100">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <ReceiptIndianRupee size={20} className="text-slate-400" />
              Recent Transactions
            </CardTitle>
            <Link href="/transactions" className="text-sm text-blue-600 hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="p-0">
            <TransactionList transactions={recentTransactions.transactions.slice(0, 5)} />
          </CardContent>
        </Card>

        <div className="lg:col-span-3 space-y-6">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Users size={20} className="text-slate-400" />
                Person Ledger
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {persons.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">No people in ledger.</p>
              ) : (
                <div className="space-y-3">
                  {await Promise.all(persons.map(async (p: Person) => {
                    const balance = await personService.calculateOutstandingBalance(USER_ID, p.id);
                    return (
                      <div key={p.id} className="flex justify-between items-center p-3 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all">
                        <div className="font-medium text-slate-900">{p.name}</div>
                        <div className="text-right">
                          <div className={cn(
                            "text-sm font-bold",
                            balance.net > 0 ? "text-emerald-600" : balance.net < 0 ? "text-rose-600" : "text-slate-500"
                          )}>
                            {balance.net > 0 ? "+" : ""}{formatCurrency(balance.net)}
                          </div>
                          <div className="text-[10px] text-slate-400 uppercase font-medium">
                            {balance.net > 0 ? "Receivable" : balance.net < 0 ? "Payable" : "Settled"}
                          </div>
                        </div>
                      </div>
                    );
                  }))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <CreditCardIcon size={20} className="text-slate-400" />
                Credit Card Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {creditCards.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">No credit cards linked.</p>
              ) : (
                <div className="space-y-4">
                  {await Promise.all(creditCards.map(async (card) => {
                    await creditCardService.syncBillingCycles(USER_ID, card.id);
                    const stats = await creditCardService.calculateCardStats(USER_ID, card.creditCard!);
                    
                    const getDueDaysMessage = (days: number) => {
                      if (days > 0) return `Due In ${days} Days`;
                      if (days === 0) return "Due Today";
                      return `Overdue by ${Math.abs(days)} Days`;
                    };

                    return (
                      <Link 
                        key={card.id} 
                        href={`/transactions?account=${card.id}&cycle=current`}
                        className="block p-4 rounded-lg bg-slate-50 hover:bg-slate-100/60 border border-slate-100 hover:border-slate-200 transition-all cursor-pointer group"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <div className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                              {card.creditCard?.cardName || card.name}
                            </div>
                            <div className="text-xs text-slate-500 font-medium">
                              Ending in {card.creditCard?.lastFourDigits}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-bold text-rose-600">{formatCurrency(stats.outstandingAmount)}</div>
                            <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Outstanding</div>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-slate-200/60 text-xs">
                          <div>
                            <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-0.5">Cycle Spend</div>
                            <div className="font-semibold text-slate-800">{formatCurrency(stats.currentCycleSpending)}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-0.5">Due Info</div>
                            <div className={cn(
                              "font-bold",
                              stats.dueDaysLeft < 0 ? "text-rose-600" :
                              stats.dueDaysLeft <= 5 ? "text-amber-600" :
                              "text-emerald-600"
                            )}>
                              {stats.outstandingAmount > 0 ? getDueDaysMessage(stats.dueDaysLeft) : "Settled"}
                            </div>
                          </div>
                        </div>
                      </Link>
                    );
                  }))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, amount, icon, description }: { title: string, amount: number, icon: React.ReactNode, description: string }) {
  return (
    <Card className="border-slate-200 shadow-sm overflow-hidden group hover:border-slate-300 transition-colors">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 rounded-lg bg-slate-50 group-hover:bg-white transition-colors">
            {icon}
          </div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
        </div>
        <div className="text-2xl font-bold text-slate-900">{formatCurrency(amount)}</div>
        <p className="text-xs text-slate-400 mt-1">{description}</p>
      </CardContent>
    </Card>
  );
}
