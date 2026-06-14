import { pgTable, text, timestamp, uuid, integer, decimal, pgEnum, primaryKey, index, foreignKey } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// Enums
export const transactionTypeEnum = pgEnum("transaction_type", [
  "income",
  "expense",
  "transfer",
  "lend",
  "borrow",
  "credit_card_expense",
  "credit_card_payment",
]);

// Tables

export const accountTypes = pgTable("account_types", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(), // e.g., 'Bank', 'Credit Card', 'Cash', 'Person'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const accounts = pgTable("accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  typeId: uuid("type_id").references(() => accountTypes.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("accounts_user_id_idx").on(table.userId),
}));

export const bankAccounts = pgTable("bank_accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  accountId: uuid("account_id").references(() => accounts.id, { onDelete: 'cascade' }).notNull(),
  bankName: text("bank_name").notNull(),
  accountNumber: text("account_number").notNull(),
  minAverageBalance: decimal("min_average_balance", { precision: 12, scale: 2 }).default("0").notNull(),
  ifsc: text("ifsc"),
  branch: text("branch"),
});

export const creditCards = pgTable("credit_cards", {
  id: uuid("id").primaryKey().defaultRandom(),
  accountId: uuid("account_id").references(() => accounts.id, { onDelete: 'cascade' }).notNull(),
  cardName: text("card_name").notNull(),
  bankName: text("bank_name").notNull(),
  lastFourDigits: text("last_four_digits").notNull(),
  creditLimit: decimal("credit_limit", { precision: 12, scale: 2 }).notNull(),
  billingDay: integer("billing_day").notNull(),
  gracePeriodDays: integer("grace_period_days").default(20).notNull(),
});

export const persons = pgTable("persons", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  phoneNumber: text("phone_number"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("persons_user_id_idx").on(table.userId),
}));

export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  parentId: uuid("parent_id"), // Self-referencing for hierarchy
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("categories_user_id_idx").on(table.userId),
  parentIdx: index("categories_parent_id_idx").on(table.parentId),
  parentFK: foreignKey({
    columns: [table.parentId],
    foreignColumns: [table.id],
  }),
}));

export const tags = pgTable("tags", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("tags_user_id_idx").on(table.userId),
}));

export const transactions = pgTable("transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  type: transactionTypeEnum("type").notNull(),
  sourceAccountId: uuid("source_account_id").references(() => accounts.id),
  destinationAccountId: uuid("destination_account_id").references(() => accounts.id),
  personId: uuid("person_id").references(() => persons.id),
  categoryId: uuid("category_id").references(() => categories.id),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  date: timestamp("date").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("transactions_user_id_idx").on(table.userId),
  dateIdx: index("transactions_date_idx").on(table.date),
}));

export const transactionTags = pgTable("transaction_tags", {
  transactionId: uuid("transaction_id").references(() => transactions.id, { onDelete: 'cascade' }).notNull(),
  tagId: uuid("tag_id").references(() => tags.id, { onDelete: 'cascade' }).notNull(),
}, (table) => ({
  pk: primaryKey({ columns: [table.transactionId, table.tagId] }),
}));

export const attachments = pgTable("attachments", {
  id: uuid("id").primaryKey().defaultRandom(),
  transactionId: uuid("transaction_id").references(() => transactions.id, { onDelete: 'cascade' }).notNull(),
  fileName: text("file_name").notNull(),
  fileUrl: text("file_url").notNull(),
  fileType: text("file_type"), // e.g., 'image/png', 'application/pdf'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const cardBillingCycles = pgTable("card_billing_cycles", {
  id: uuid("id").primaryKey().defaultRandom(),
  cardId: uuid("card_id").references(() => creditCards.id, { onDelete: 'cascade' }).notNull(),
  cycleStartDate: timestamp("cycle_start_date").notNull(),
  cycleEndDate: timestamp("cycle_end_date").notNull(),
  statementDate: timestamp("statement_date").notNull(),
  dueDate: timestamp("due_date").notNull(),
  openingBalance: decimal("opening_balance", { precision: 12, scale: 2 }).default("0").notNull(),
  closingBalance: decimal("closing_balance", { precision: 12, scale: 2 }).default("0").notNull(),
  status: text("status").default("unpaid").notNull(), // 'unpaid', 'partially_paid', 'paid'
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  cardIdIdx: index("card_billing_cycles_card_id_idx").on(table.cardId),
}));

// Relations

export const accountTypesRelations = relations(accountTypes, ({ many }) => ({
  accounts: many(accounts),
}));

export const accountsRelations = relations(accounts, ({ one, many }) => ({
  type: one(accountTypes, {
    fields: [accounts.typeId],
    references: [accountTypes.id],
  }),
  bankAccount: one(bankAccounts, {
    fields: [accounts.id],
    references: [bankAccounts.accountId],
  }),
  creditCard: one(creditCards, {
    fields: [accounts.id],
    references: [creditCards.accountId],
  }),
  sourceTransactions: many(transactions, { relationName: "sourceAccount" }),
  destinationTransactions: many(transactions, { relationName: "destinationAccount" }),
}));

export const bankAccountsRelations = relations(bankAccounts, ({ one }) => ({
  account: one(accounts, {
    fields: [bankAccounts.accountId],
    references: [accounts.id],
  }),
}));

export const creditCardsRelations = relations(creditCards, ({ one, many }) => ({
  account: one(accounts, {
    fields: [creditCards.accountId],
    references: [accounts.id],
  }),
  billingCycles: many(cardBillingCycles),
}));

export const cardBillingCyclesRelations = relations(cardBillingCycles, ({ one }) => ({
  card: one(creditCards, {
    fields: [cardBillingCycles.cardId],
    references: [creditCards.id],
  }),
}));

export const personsRelations = relations(persons, ({ many }) => ({
  transactions: many(transactions),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
    relationName: "subcategories",
  }),
  subcategories: many(categories, { relationName: "subcategories" }),
  transactions: many(transactions),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  transactionTags: many(transactionTags),
}));

export const transactionsRelations = relations(transactions, ({ one, many }) => ({
  sourceAccount: one(accounts, {
    fields: [transactions.sourceAccountId],
    references: [accounts.id],
    relationName: "sourceAccount",
  }),
  destinationAccount: one(accounts, {
    fields: [transactions.destinationAccountId],
    references: [accounts.id],
    relationName: "destinationAccount",
  }),
  person: one(persons, {
    fields: [transactions.personId],
    references: [persons.id],
  }),
  category: one(categories, {
    fields: [transactions.categoryId],
    references: [categories.id],
  }),
  transactionTags: many(transactionTags),
  attachments: many(attachments),
}));

export const transactionTagsRelations = relations(transactionTags, ({ one }) => ({
  transaction: one(transactions, {
    fields: [transactionTags.transactionId],
    references: [transactions.id],
  }),
  tag: one(tags, {
    fields: [transactionTags.tagId],
    references: [tags.id],
  }),
}));

export const attachmentsRelations = relations(attachments, ({ one }) => ({
  transaction: one(transactions, {
    fields: [attachments.transactionId],
    references: [transactions.id],
  }),
}));
