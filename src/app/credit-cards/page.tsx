import { AccountService } from "@/services/account.service";
import { CreditCardService } from "@/services/credit-card.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import { CreditCard as CardIcon, Calendar, Clock, AlertCircle } from "lucide-react";

const USER_ID = "default-user-id";

export default async function CreditCardsPage() {
  const accountService = new AccountService();
  const creditCardService = new CreditCardService();
  
  const accounts = await accountService.getAccounts(USER_ID);
  const creditCards = accounts.filter(a => a.creditCard);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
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
            return (
              <Card key={card.id} className="border-slate-200 shadow-sm overflow-hidden">
                <CardHeader className="bg-slate-900 text-white p-6">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <CardTitle className="text-xl font-bold">{card.name}</CardTitle>
                      <p className="text-slate-400 text-sm">{card.creditCard?.bankName} • **** {card.creditCard?.lastFourDigits}</p>
                    </div>
                    <CardIcon size={24} className="text-slate-400" />
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="p-6 grid grid-cols-2 gap-8 border-b border-slate-100">
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Current Cycle Spend</p>
                      <p className="text-xl font-bold text-slate-900">{formatCurrency(stats.currentCycleSpending)}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Utilization</p>
                      <p className={`text-xl font-bold ${stats.utilization > 80 ? "text-rose-600" : stats.utilization > 50 ? "text-amber-600" : "text-emerald-600"}`}>
                        {stats.utilization.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                  
                  <div className="p-6 bg-slate-50 grid grid-cols-3 gap-4">
                    <div className="flex items-center gap-3">
                      <Calendar size={16} className="text-slate-400" />
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Billing Day</p>
                        <p className="text-sm font-semibold">{card.creditCard?.billingDay}th</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock size={16} className="text-slate-400" />
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Due Date</p>
                        <p className="text-sm font-semibold">{formatDate(new Date(stats.dueDate))}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <AlertCircle size={16} className="text-slate-400" />
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Outstanding</p>
                        <p className="text-sm font-semibold text-rose-600">{formatCurrency(stats.outstandingAmount)}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          }))
        )}
      </div>
    </div>
  );
}
