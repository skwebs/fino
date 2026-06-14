import { db } from "@/db/db";
import { categories } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export class CategoryRepository {
  async create(data: typeof categories.$inferInsert) {
    const [result] = await db.insert(categories).values(data).returning();
    return result;
  }

  async findAllByUserId(userId: string) {
    return await db.query.categories.findMany({
      where: eq(categories.userId, userId),
      with: {
        subcategories: true,
      },
    });
  }

  async findById(id: string, userId: string) {
    return await db.query.categories.findFirst({
      where: (categories, { and, eq }) => and(eq(categories.id, id), eq(categories.userId, userId)),
      with: {
        subcategories: true,
      },
    });
  }

  async update(id: string, userId: string, data: Partial<typeof categories.$inferInsert>) {
    const [result] = await db
      .update(categories)
      .set(data)
      .where(and(eq(categories.id, id), eq(categories.userId, userId)))
      .returning();
    return result;
  }

  async delete(id: string, userId: string) {
    return await db
      .delete(categories)
      .where(and(eq(categories.id, id), eq(categories.userId, userId)))
      .returning();
  }
}
