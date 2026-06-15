import { db } from "@/db/db";
import { transactions, transactionTags, attachments } from "@/db/schema";
import { eq, and, between, gte, lte, sql, inArray } from "drizzle-orm";

export interface TransactionFilters {
  startDate?: Date;
  endDate?: Date;
  accountId?: string;
  personId?: string;
  categoryId?: string;
  type?: typeof transactions.$inferSelect.type;
  minAmount?: string;
  maxAmount?: string;
}

export class TransactionRepository {
  async create(
    data: typeof transactions.$inferInsert,
    tags?: string[],
    attachmentData?: Omit<typeof attachments.$inferInsert, "transactionId">[]
  ) {
    return await db.transaction(async (tx) => {
      const [newTransaction] = await tx.insert(transactions).values(data).returning();

      if (tags && tags.length > 0) {
        await tx.insert(transactionTags).values(
          tags.map((tagId) => ({
            transactionId: newTransaction.id,
            tagId,
          }))
        );
      }

      if (attachmentData && attachmentData.length > 0) {
        await tx.insert(attachments).values(
          attachmentData.map((att) => ({
            ...att,
            transactionId: newTransaction.id,
          }))
        );
      }

      return newTransaction;
    });
  }

  async findFiltered(userId: string, filters: TransactionFilters) {
    const whereClauses = [eq(transactions.userId, userId)];

    if (filters.startDate && filters.endDate) {
      whereClauses.push(between(transactions.date, filters.startDate, filters.endDate));
    } else if (filters.startDate) {
      whereClauses.push(gte(transactions.date, filters.startDate));
    } else if (filters.endDate) {
      whereClauses.push(lte(transactions.date, filters.endDate));
    }

    if (filters.accountId) {
      whereClauses.push(
        sql`(${transactions.sourceAccountId} = ${filters.accountId} OR ${transactions.destinationAccountId} = ${filters.accountId})`
      );
    }

    if (filters.personId) {
      whereClauses.push(eq(transactions.personId, filters.personId));
    }

    if (filters.categoryId) {
      whereClauses.push(eq(transactions.categoryId, filters.categoryId));
    }

    if (filters.type) {
      whereClauses.push(eq(transactions.type, filters.type));
    }

    if (filters.minAmount) {
      whereClauses.push(gte(transactions.amount, filters.minAmount));
    }

    if (filters.maxAmount) {
      whereClauses.push(lte(transactions.amount, filters.maxAmount));
    }

    const results = await db.query.transactions.findMany({
      where: and(...whereClauses),
      with: {
        sourceAccount: true,
        destinationAccount: true,
        person: true,
        category: true,
        transactionTags: {
          with: {
            tag: true,
          },
        },
        attachments: true,
      },
      orderBy: (transactions, { desc }) => [desc(transactions.date)],
    });

    const totalCount = results.length;
    const sumAmount = results.reduce((sum, t) => sum + parseFloat(t.amount), 0);

    return {
      transactions: results,
      totalCount,
      sumAmount,
    };
  }

  async getTransactionsByUserId(userId: string) {
    return await db.query.transactions.findMany({
      where: eq(transactions.userId, userId),
      with: {
        sourceAccount: true,
        destinationAccount: true,
        person: true,
        category: true,
      },
    });
  }

  async findById(id: string, userId: string) {
    return await db.query.transactions.findFirst({
      where: and(eq(transactions.id, id), eq(transactions.userId, userId)),
      with: {
        sourceAccount: true,
        destinationAccount: true,
        person: true,
        category: true,
        transactionTags: {
          with: {
            tag: true,
          },
        },
        attachments: true,
      },
    });
  }

  async update(
    id: string,
    userId: string,
    data: Partial<typeof transactions.$inferInsert>,
    tags?: string[],
    attachmentData?: Omit<typeof attachments.$inferInsert, "transactionId">[],
    deletedAttachmentIds?: string[]
  ) {
    return await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(transactions)
        .set({ ...data, updatedAt: new Date() })
        .where(and(eq(transactions.id, id), eq(transactions.userId, userId)))
        .returning();

      if (tags) {
        // Clear existing tags and insert new ones
        await tx.delete(transactionTags).where(eq(transactionTags.transactionId, id));
        if (tags.length > 0) {
          await tx.insert(transactionTags).values(
            tags.map((tagId) => ({
              transactionId: id,
              tagId,
            }))
          );
        }
      }

      // Handle deleted attachments
      if (deletedAttachmentIds && deletedAttachmentIds.length > 0) {
        await tx.delete(attachments).where(
          and(
            eq(attachments.transactionId, id),
            inArray(attachments.id, deletedAttachmentIds)
          )
        );
      }

      if (attachmentData && attachmentData.length > 0) {
        await tx.insert(attachments).values(
          attachmentData.map((att) => ({
            ...att,
            transactionId: id,
          }))
        );
      }

      return updated;
    });
  }

  async delete(id: string, userId: string) {
    return await db
      .delete(transactions)
      .where(and(eq(transactions.id, id), eq(transactions.userId, userId)))
      .returning();
  }
}
