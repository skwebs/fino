import { db } from "@/db/db";
import { persons } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export class PersonRepository {
  async create(data: typeof persons.$inferInsert) {
    const [result] = await db.insert(persons).values(data).returning();
    return result;
  }

  async findAllByUserId(userId: string) {
    return await db.query.persons.findMany({
      where: eq(persons.userId, userId),
    });
  }

  async findById(id: string, userId: string) {
    return await db.query.persons.findFirst({
      where: (persons, { and, eq }) => and(eq(persons.id, id), eq(persons.userId, userId)),
    });
  }

  async update(id: string, userId: string, data: Partial<typeof persons.$inferInsert>) {
    const [result] = await db
      .update(persons)
      .set(data)
      .where(and(eq(persons.id, id), eq(persons.userId, userId)))
      .returning();
    return result;
  }

  async delete(id: string, userId: string) {
    return await db
      .delete(persons)
      .where(and(eq(persons.id, id), eq(persons.userId, userId)))
      .returning();
  }
}
