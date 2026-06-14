"use server";

import { TagRepository } from "@/repositories/tag.repository";
import { revalidatePath } from "next/cache";

const tagRepo = new TagRepository();

interface TagInput {
  name: string;
}

export async function createTagAction(userId: string, data: TagInput) {
  try {
    await tagRepo.create({
      ...data,
      userId,
    });
    revalidatePath("/tags");
    return { success: true };
  } catch (error) {
    console.error("Failed to create tag:", error);
    return { error: "Failed to create tag" };
  }
}

export async function updateTagAction(id: string, userId: string, data: TagInput) {
  try {
    await tagRepo.update(id, userId, data);
    revalidatePath("/tags");
    return { success: true };
  } catch (error) {
    console.error("Failed to update tag:", error);
    return { error: "Failed to update tag" };
  }
}

export async function deleteTagAction(id: string, userId: string) {
  try {
    await tagRepo.delete(id, userId);
    revalidatePath("/tags");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete tag:", error);
    return { error: "Failed to delete tag" };
  }
}
