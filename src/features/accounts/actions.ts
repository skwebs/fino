"use server";

import { AccountRepository } from "@/repositories/account.repository";
import { revalidatePath } from "next/cache";

const accountRepo = new AccountRepository();

interface CreateAccountInput {
  name: string;
  typeId: string;
  bankDetails?: {
    bankName: string;
    accountNumber: string;
    minAverageBalance?: string;
    ifsc?: string | null;
    branch?: string | null;
  };
  cardDetails?: {
    cardName: string;
    bankName: string;
    lastFourDigits: string;
    creditLimit: string;
    billingDay: number;
    gracePeriodDays?: number;
  };
}

export async function createAccountAction(userId: string, data: CreateAccountInput) {
  try {
    const { bankDetails, cardDetails, ...accountData } = data;
    
    const account = await accountRepo.create({
      ...accountData,
      userId,
    });

    if (bankDetails && Object.keys(bankDetails).length > 0) {
      await accountRepo.createBankAccount({
        ...bankDetails,
        accountId: account.id,
      });
    }

    if (cardDetails && Object.keys(cardDetails).length > 0) {
      await accountRepo.createCreditCard({
        ...cardDetails,
        gracePeriodDays: cardDetails.gracePeriodDays ?? 20,
        accountId: account.id,
      });
    }

    revalidatePath("/accounts");
    return { success: true };
  } catch (error) {
    console.error("Failed to create account:", error);
    return { error: "Failed to create account" };
  }
}

export async function updateAccountAction(id: string, userId: string, data: CreateAccountInput) {
  try {
    const { bankDetails, cardDetails, ...accountData } = data;
    
    await accountRepo.update(id, userId, accountData);

    if (bankDetails && Object.keys(bankDetails).length > 0) {
      await accountRepo.updateBankAccount(id, bankDetails);
    }

    if (cardDetails && Object.keys(cardDetails).length > 0) {
      await accountRepo.updateCreditCard(id, {
        ...cardDetails,
        gracePeriodDays: cardDetails.gracePeriodDays ?? 20,
      });
    }

    revalidatePath("/accounts");
    return { success: true };
  } catch (error) {
    console.error("Failed to update account:", error);
    return { error: "Failed to update account" };
  }
}

export async function deleteAccountAction(id: string, userId: string) {
  try {
    await accountRepo.delete(id, userId);
    revalidatePath("/accounts");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete account:", error);
    return { error: "Failed to delete account" };
  }
}
