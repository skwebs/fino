import { TagRepository } from "@/repositories/tag.repository";
import { notFound } from "next/navigation";
import { db } from "@/db/db";
import { transactionTags } from "@/db/schema";
import { eq } from "drizzle-orm";
import TagDetailsClient from "./TagDetailsClient";

const USER_ID = "default-user-id";

interface TagDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function TagDetailPage({ params }: TagDetailPageProps) {
  const { id } = await params;
  const tagRepo = new TagRepository();

  const tag = await tagRepo.findById(id, USER_ID);

  if (!tag) {
    notFound();
  }

  // Fetch transactions associated with this tag
  const tagTxRelations = await db.query.transactionTags.findMany({
    where: eq(transactionTags.tagId, id),
    with: {
      transaction: {
        with: {
          sourceAccount: true,
          destinationAccount: true,
          person: true,
          category: true,
        }
      }
    }
  });

  const transactions = tagTxRelations
    .map(r => r.transaction)
    .filter((tx): tx is NonNullable<typeof tx> => !!tx);

  const totalCount = transactions.length;
  const sumAmount = transactions.reduce((sum, t) => sum + parseFloat(t.amount), 0);

  return (
    <TagDetailsClient 
      tag={tag} 
      transactions={transactions}
      totalCount={totalCount}
      sumAmount={sumAmount}
    />
  );
}
