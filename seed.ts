import 'dotenv/config';
import { db } from "./src/db/db";
import { accountTypes } from "./src/db/schema";

async function seed() {
  console.log("Seeding account types...");
  try {
    await db.insert(accountTypes).values([
      { name: "Bank" },
      { name: "Credit Card" },
      { name: "Cash" },
      { name: "Person" },
    ]);
    console.log("Seeding completed successfully.");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}

seed();
