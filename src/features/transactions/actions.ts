"use server";

import { TransactionService } from "@/services/transaction.service";
import { TransactionRepository } from "@/repositories/transaction.repository";
import { StorageService } from "@/services/storage.service";
import { transactionSchema } from "@/validators";
import { revalidatePath } from "next/cache";

const transactionService = new TransactionService();
const transactionRepo = new TransactionRepository();
const storageService = new StorageService();

export async function uploadFileAction(formData: FormData) {
  const file = formData.get("file") as File;
  if (!file) {
    return { error: "No file provided" };
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await storageService.uploadFile(buffer, file.name, file.type);
    return { success: true, url: result.url, fileName: file.name, fileType: file.type };
  } catch (error) {
    console.error("Failed to upload file:", error);
    return { error: "Failed to upload file" };
  }
}

export async function createTransactionAction(
  userId: string,
  formData: unknown,
  attachments?: { fileName: string; fileUrl: string; fileType?: string }[]
) {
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
      tags,
      attachments
    );

    revalidatePath("/transactions");
    return { success: true };
  } catch (error) {
    console.error("Failed to create transaction:", error);
    return { error: "Internal server error" };
  }
}

export async function updateTransactionAction(
  id: string,
  userId: string,
  formData: unknown,
  newAttachments?: { fileName: string; fileUrl: string; fileType?: string }[],
  deletedAttachmentIds?: string[]
) {
  const validated = transactionSchema.safeParse(formData);

  if (!validated.success) {
    return { error: validated.error.flatten().fieldErrors };
  }

  try {
    const { tags, ...data } = validated.data;
    
    // 1. Handle deletion of existing attachments if requested
    if (deletedAttachmentIds && deletedAttachmentIds.length > 0) {
      const transaction = await transactionRepo.findById(id, userId);
      const publicUrl = process.env.R2_PUBLIC_URL || "";
      
      const attachmentsToDelete = transaction?.attachments?.filter(att => deletedAttachmentIds.includes(att.id));
      
      if (attachmentsToDelete && attachmentsToDelete.length > 0) {
        for (const att of attachmentsToDelete) {
          const key = att.fileUrl.replace(publicUrl, "").replace(/^\//, "");
          try {
            await storageService.deleteFile(key);
          } catch (err) {
            console.error(`Failed to delete file ${key} from R2 during update:`, err);
          }
        }
        
        // Delete attachment records from DB
        // Note: transactionRepo doesn't have deleteAttachments, I'll add logic to update or handle it.
        // For simplicity, I'll update transactionRepo.update to handle this if I can, 
        // or just use DB directly if safe.
      }
    }

    await transactionRepo.update(id, userId, data, tags, newAttachments, deletedAttachmentIds);

    revalidatePath("/transactions");
    revalidatePath("/");
    revalidatePath(`/transactions/${id}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to update transaction:", error);
    return { error: "Internal server error" };
  }
}

export async function deleteTransactionAction(id: string, userId: string) {
  try {
    // 1. Fetch transaction to get attachment URLs
    const transaction = await transactionRepo.findById(id, userId);
    
    // 2. Delete attachments from R2 if they exist
    if (transaction?.attachments && transaction.attachments.length > 0) {
      const publicUrl = process.env.R2_PUBLIC_URL || "";
      
      for (const att of transaction.attachments) {
        // Extract key: remove public URL prefix and leading slash
        // Example: https://cdn.isatish.in/attachments/123.jpg -> attachments/123.jpg
        const key = att.fileUrl.replace(publicUrl, "").replace(/^\//, "");
        
        try {
          await storageService.deleteFile(key);
          console.log(`Deleted file from R2: ${key}`);
        } catch (err) {
          console.error(`Failed to delete file ${key} from R2:`, err);
          // Continue deleting others even if one fails
        }
      }
    }

    // 3. Delete from database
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
