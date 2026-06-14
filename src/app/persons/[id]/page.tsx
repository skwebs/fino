import { PersonRepository } from "@/repositories/person.repository";
import { TransactionRepository } from "@/repositories/transaction.repository";
import { PersonService } from "@/services/person.service";
import { notFound } from "next/navigation";
import PersonDetailsClient from "./PersonDetailsClient";

const USER_ID = "default-user-id";

interface PersonDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function PersonDetailPage({ params }: PersonDetailPageProps) {
  const { id } = await params;
  const personRepo = new PersonRepository();
  const transactionRepo = new TransactionRepository();
  const personService = new PersonService();

  const person = await personRepo.findById(id, USER_ID);

  if (!person) {
    notFound();
  }

  const transactionsResult = await transactionRepo.findFiltered(USER_ID, { personId: id });
  const balance = await personService.calculateOutstandingBalance(USER_ID, id);

  return (
    <PersonDetailsClient 
      person={person} 
      transactions={transactionsResult.transactions}
      totalCount={transactionsResult.totalCount}
      sumAmount={transactionsResult.sumAmount}
      balance={balance}
    />
  );
}
