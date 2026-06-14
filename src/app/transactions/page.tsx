import { TransactionRepository } from "@/repositories/transaction.repository";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TransactionList } from "@/components/TransactionList";
import { ReceiptIndianRupee } from "lucide-react";

const USER_ID = "default-user-id";

export default async function TransactionsPage() {
  const transactionRepo = new TransactionRepository();
  const result = await transactionRepo.findFiltered(USER_ID, {});

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Transactions</h1>
        <p className="text-slate-500">History of all your financial movements.</p>
      </div>

      <Card className="border-slate-200 overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-row items-center justify-between">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <ReceiptIndianRupee size={20} className="text-slate-400" />
            All Transactions
          </CardTitle>
          <div className="text-sm font-medium text-slate-500">
            {result.totalCount} items • Total: {result.sumAmount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <TransactionList transactions={result.transactions} />
        </CardContent>
      </Card>
    </div>
  );
}
