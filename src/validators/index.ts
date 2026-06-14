import { z } from "zod";

export const accountSchema = z.object({
  name: z.string().min(1, "Account name is required"),
  typeId: z.string().uuid("Invalid account type"),
});

export const bankAccountSchema = z.object({
  bankName: z.string().min(1, "Bank name is required"),
  accountNumber: z.string().min(1, "Account number is required"),
  minAverageBalance: z.string().optional().default("0"),
  ifsc: z.string().optional().nullable(),
  branch: z.string().optional().nullable(),
});

export const creditCardSchema = z.object({
  cardName: z.string().min(1, "Card name is required"),
  bankName: z.string().min(1, "Bank name is required"),
  lastFourDigits: z.string().length(4, "Must be exactly 4 digits"),
  creditLimit: z.string().min(1, "Credit limit is required"),
  billingDay: z.number().int().min(1).max(31),
  gracePeriodDays: z.number().int().min(0, "Grace period must be non-negative").default(20),
});

export const personSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phoneNumber: z.string().optional(),
});

export const categorySchema = z.object({
  name: z.string().min(1, "Category name is required"),
  parentId: z.string().uuid().optional().nullable().or(z.literal("")),
}).transform((data) => ({
  ...data,
  parentId: data.parentId === "" ? null : data.parentId,
}));

export const tagSchema = z.object({
  name: z.string().min(1, "Tag name is required"),
});

export const transactionSchema = z.object({
  type: z.enum([
    "income",
    "expense",
    "transfer",
    "lend",
    "borrow",
    "credit_card_expense",
    "credit_card_payment",
  ]),
  sourceAccountId: z.string().uuid().nullable().or(z.literal("")).transform(val => val === "" ? null : val).optional(),
  destinationAccountId: z.string().uuid().nullable().or(z.literal("")).transform(val => val === "" ? null : val).optional(),
  personId: z.string().uuid().nullable().or(z.literal("")).transform(val => val === "" ? null : val).optional(),
  categoryId: z.string().uuid().nullable().or(z.literal("")).transform(val => val === "" ? null : val).optional(),
  amount: z.string().min(1, "Amount is required"),
  date: z.date(),
  description: z.string().optional().nullable(),
  tags: z.array(z.string().uuid()).optional(),
});
