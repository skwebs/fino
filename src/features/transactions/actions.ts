"use server";

import { TransactionService } from "@/services/transaction.service";
import { TransactionRepository } from "@/repositories/transaction.repository";
import { transactionSchema } from "@/validators";
import { revalidatePath } from "next/cache";

const transactionService = new TransactionService();
const transactionRepo = new TransactionRepository();

export async function createTransactionAction(userId: string, formData: unknown) {
  const validated = transactionSchema.safeParse(formData);

  if (!validated.success) {
    return { error: validated.error.flatten().fieldErrors };
  }

  try {
    const { tags, ...data } = validated.data;
    await transactionRepo.create(
      {
        ...data,
        userId,
      },
      tags
    );

    revalidatePath("/transactions");
    return { success: true };
  } catch (error) {
    console.error("Failed to create transaction:", error);
    return { error: "Internal server error" };
  }
}

export async function updateTransactionAction(id: string, userId: string, formData: unknown) {
  const validated = transactionSchema.safeParse(formData);

  if (!validated.success) {
    return { error: validated.error.flatten().fieldErrors };
  }

  try {
    const { tags, ...data } = validated.data;
    await transactionRepo.update(id, userId, data, tags);

    revalidatePath("/transactions");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Failed to update transaction:", error);
    return { error: "Internal server error" };
  }
}

export async function deleteTransactionAction(id: string, userId: string) {
  try {
    await transactionRepo.delete(id, userId);
    revalidatePath("/transactions");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete transaction:", error);
    return { error: "Internal server error" };
  }
}

export async function getMonthlyReportAction(userId: string, month: Date) {
  try {
    return await transactionService.getMonthlyReport(userId, month);
  } catch (error) {
    console.error("Failed to fetch monthly report:", error);
    return { error: "Failed to fetch report" };
  }
}
