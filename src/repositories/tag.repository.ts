import { db } from "@/db/db";
import { tags } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export class TagRepository {
  async create(data: typeof tags.$inferInsert) {
    const [result] = await db.insert(tags).values(data).returning();
    return result;
  }

  async findAllByUserId(userId: string) {
    return await db.query.tags.findMany({
      where: eq(tags.userId, userId),
    });
  }

  async findById(id: string, userId: string) {
    return await db.query.tags.findFirst({
      where: and(eq(tags.id, id), eq(tags.userId, userId)),
    });
  }

  async update(id: string, userId: string, data: Partial<typeof tags.$inferInsert>) {
    const [result] = await db
      .update(tags)
      .set(data)
      .where(and(eq(tags.id, id), eq(tags.userId, userId)))
      .returning();
    return result;
  }

  async delete(id: string, userId: string) {
    return await db
      .delete(tags)
      .where(and(eq(tags.id, id), eq(tags.userId, userId)))
      .returning();
  }
}
