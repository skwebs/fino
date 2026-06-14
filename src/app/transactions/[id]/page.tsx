import { TransactionRepository } from "@/repositories/transaction.repository";
import { notFound } from "next/navigation";
import TransactionDetailsClient from "./TransactionDetailsClient";

const USER_ID = "default-user-id";

interface TransactionDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function TransactionDetailPage({ params }: TransactionDetailPageProps) {
  const { id } = await params;
  const transactionRepo = new TransactionRepository();

  const transaction = await transactionRepo.findById(id, USER_ID);

  if (!transaction) {
    notFound();
  }

  return (
    <TransactionDetailsClient transaction={transaction} />
  );
}
