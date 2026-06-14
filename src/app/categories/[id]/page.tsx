import { CategoryRepository } from "@/repositories/category.repository";
import { TransactionRepository } from "@/repositories/transaction.repository";
import { notFound } from "next/navigation";
import CategoryDetailsClient from "./CategoryDetailsClient";

const USER_ID = "default-user-id";

interface CategoryDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function CategoryDetailPage({ params }: CategoryDetailPageProps) {
  const { id } = await params;
  const categoryRepo = new CategoryRepository();
  const transactionRepo = new TransactionRepository();

  const category = await categoryRepo.findById(id, USER_ID);

  if (!category) {
    notFound();
  }

  const transactionsResult = await transactionRepo.findFiltered(USER_ID, { categoryId: id });

  return (
    <CategoryDetailsClient 
      category={category} 
      transactions={transactionsResult.transactions}
      totalCount={transactionsResult.totalCount}
      sumAmount={transactionsResult.sumAmount}
    />
  );
}
