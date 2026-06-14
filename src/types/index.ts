import { 
  accounts, 
  bankAccounts, 
  creditCards, 
  persons, 
  categories, 
  tags, 
  transactions, 
  accountTypes,
  attachments,
  transactionTags,
  cardBillingCycles
} from "@/db/schema";

export type Account = typeof accounts.$inferSelect;
export type BankAccount = typeof bankAccounts.$inferSelect;
export type CreditCard = typeof creditCards.$inferSelect;
export type Person = typeof persons.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Tag = typeof tags.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type AccountType = typeof accountTypes.$inferSelect;
export type Attachment = typeof attachments.$inferSelect;
export type TransactionTag = typeof transactionTags.$inferSelect;

export type CardBillingCycle = typeof cardBillingCycles.$inferSelect;

export type AccountWithDetails = Account & {
  type: AccountType;
  bankAccount?: BankAccount | null;
  creditCard?: (CreditCard & { billingCycles?: CardBillingCycle[] }) | null;
};

export type CategoryWithSubcategories = Category & {
  subcategories?: Category[] | null;
};

export type TransactionWithDetails = Transaction & {
  sourceAccount?: Account | null;
  destinationAccount?: Account | null;
  person?: Person | null;
  category?: Category | null;
  transactionTags?: (TransactionTag & { tag: Tag })[] | null;
  attachments?: Attachment[] | null;
};
