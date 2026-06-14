import { db } from "@/db/db";
import { accounts, bankAccounts, creditCards } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export class AccountRepository {
  async findById(id: string, userId: string) {
    return await db.query.accounts.findFirst({
      where: and(eq(accounts.id, id), eq(accounts.userId, userId)),
      with: {
        type: true,
        bankAccount: true,
        creditCard: {
          with: {
            billingCycles: {
              orderBy: (cycles, { desc }) => [desc(cycles.cycleStartDate)],
            },
          },
        },
      },
    });
  }

  async findAllByUserId(userId: string) {
    return await db.query.accounts.findMany({
      where: eq(accounts.userId, userId),
      with: {
        type: true,
        bankAccount: true,
        creditCard: {
          with: {
            billingCycles: {
              orderBy: (cycles, { desc }) => [desc(cycles.cycleStartDate)],
            },
          },
        },
      },
    });
  }

  async create(data: typeof accounts.$inferInsert) {
    const [result] = await db.insert(accounts).values(data).returning();
    return result;
  }

  async createBankAccount(data: typeof bankAccounts.$inferInsert) {
    const [result] = await db.insert(bankAccounts).values(data).returning();
    return result;
  }

  async createCreditCard(data: typeof creditCards.$inferInsert) {
    const [result] = await db.insert(creditCards).values(data).returning();
    return result;
  }

  async getAccountTypes() {
    return await db.query.accountTypes.findMany();
  }

  async update(id: string, userId: string, data: Partial<typeof accounts.$inferInsert>) {
    const [result] = await db
      .update(accounts)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(accounts.id, id), eq(accounts.userId, userId)))
      .returning();
    return result;
  }

  async updateBankAccount(accountId: string, data: Partial<typeof bankAccounts.$inferInsert>) {
    const [result] = await db
      .update(bankAccounts)
      .set(data)
      .where(eq(bankAccounts.accountId, accountId))
      .returning();
    return result;
  }

  async updateCreditCard(accountId: string, data: Partial<typeof creditCards.$inferInsert>) {
    const [result] = await db
      .update(creditCards)
      .set(data)
      .where(eq(creditCards.accountId, accountId))
      .returning();
    return result;
  }

  async delete(id: string, userId: string) {
    return await db
      .delete(accounts)
      .where(and(eq(accounts.id, id), eq(accounts.userId, userId)))
      .returning();
  }
}
