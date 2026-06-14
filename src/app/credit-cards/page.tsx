import { AccountService } from "@/services/account.service";
import { CreditCardService } from "@/services/credit-card.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { CreditCard as CardIcon, Calendar, Clock, AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";

const USER_ID = "default-user-id";

export default async function CreditCardsPage() {
  const accountService = new AccountService();
  const creditCardService = new CreditCardService();
  
  const accounts = await accountService.getAccounts(USER_ID);
  const creditCards = accounts.filter(a => a.creditCard);

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Credit Cards</h1>
        <p className="text-slate-500">Monitor billing cycles, dues, and spending limits.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {creditCards.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white rounded-xl border border-dashed text-slate-500">
            No credit cards linked.
          </div>
        ) : (
          await Promise.all(creditCards.map(async (card) => {
            await creditCardService.syncBillingCycles(USER_ID, card.id);
            const stats = await creditCardService.calculateCardStats(USER_ID, card.creditCard!);
            const hasMultipleAmounts = Math.abs(stats.outstandingAmount - stats.currentCycleSpending) > 0.01;
            
            // Due countdown helper
            const getDueDaysMessage = (days: number) => {
              if (days > 0) return `Due In ${days} Days`;
              if (days === 0) return "Due Today";
              return `Overdue by ${Math.abs(days)} Days`;
            };

            return (
              <Link key={card.id} href={`/transactions?account=${card.id}&cycle=current`} className="block group">
                <Card className="border-slate-200 group-hover:border-slate-300 shadow-sm overflow-hidden transition-all duration-300">
                  <CardHeader className="bg-slate-900 text-white p-6 relative">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <CardTitle className="text-xl font-bold group-hover:text-blue-400 transition-colors">
                          {card.creditCard?.cardName || card.name}
                        </CardTitle>
                        <p className="text-slate-400 text-sm font-medium">
                          {card.creditCard?.bankName} •••• {card.creditCard?.lastFourDigits}
                        </p>
                      </div>
                      <CardIcon size={24} className="text-slate-400 group-hover:text-blue-400 transition-colors" />
                    </div>
                    <div className="absolute right-6 bottom-6 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 text-xs text-blue-400 font-semibold">
                      View Transactions <ArrowRight size={14} />
                    </div>
                  </CardHeader>
                  <CardContent className="p-0 bg-white">
                    {/* Billing Cycle Details */}
                    <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-0.5 block">Current Cycle</span>
                        <span className="font-semibold text-slate-700">
                          {formatDate(new Date(stats.currentCycle.start))} → {formatDate(new Date(stats.currentCycle.end))}
                        </span>
                      </div>
                      <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg font-bold text-[10px] uppercase tracking-wider">
                        {stats.cycleDaysLeft} Days Left
                      </span>
                    </div>

                    {/* Spend Numbers */}
                    <div className="p-6 grid grid-cols-2 gap-8 border-b border-slate-100">
                      <div className="space-y-1">
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Current Cycle Spend</p>
                        <p className="text-2xl font-bold text-slate-900">{formatCurrency(stats.currentCycleSpending)}</p>
                      </div>
                      {hasMultipleAmounts ? (
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Outstanding</p>
                          <p className="text-2xl font-bold text-rose-600">{formatCurrency(stats.outstandingAmount)}</p>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Credit Limit</p>
                          <p className="text-2xl font-bold text-slate-900">{formatCurrency(stats.creditLimit)}</p>
                        </div>
                      )}
                    </div>

                    {/* Bottom Info Bar */}
                    <div className="p-6 bg-slate-50/50 grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs border-t border-slate-100">
                      <div className="flex items-center gap-3">
                        <Clock size={16} className="text-slate-400 shrink-0" />
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase font-bold">Due Date</p>
                          <p className="text-sm font-semibold text-slate-700">{formatDate(new Date(stats.dueDate))}</p>
                        </div>
                      </div>
                      
                      {stats.outstandingAmount > 0 && (
                        <div className="flex items-center gap-3">
                          <AlertCircle size={16} className={cn(
                            "shrink-0",
                            stats.dueDaysLeft < 0 ? "text-rose-500" : "text-amber-500"
                          )} />
                          <div>
                            <p className="text-[10px] text-slate-400 uppercase font-bold">Status</p>
                            <p className={cn(
                              "text-sm font-semibold",
                              stats.dueDaysLeft < 0 ? "text-rose-600" :
                              stats.dueDaysLeft <= 5 ? "text-amber-600" :
                              "text-emerald-600"
                            )}>
                              {getDueDaysMessage(stats.dueDaysLeft)}
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-3 col-span-2 sm:col-span-1">
                        <div className="w-full">
                          <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">
                            <span>Utilization</span>
                            <span className={cn(
                              stats.utilization > 80 ? "text-rose-600" :
                              stats.utilization > 50 ? "text-amber-600" :
                              "text-emerald-600"
                            )}>
                              {stats.utilization.toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className={cn(
                                "h-1.5 rounded-full",
                                stats.utilization > 80 ? "bg-rose-500" :
                                stats.utilization > 50 ? "bg-amber-500" :
                                "bg-emerald-500"
                              )}
                              style={{ width: `${Math.min(100, stats.utilization)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          }))
        )}
      </div>
    </div>
  );
}
