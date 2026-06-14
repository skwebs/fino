"use server";

import { CategoryRepository } from "@/repositories/category.repository";
import { revalidatePath } from "next/cache";

const categoryRepo = new CategoryRepository();

interface CategoryInput {
  name: string;
  parentId?: string | null;
}

export async function createCategoryAction(userId: string, data: CategoryInput) {
  try {
    await categoryRepo.create({
      ...data,
      userId,
    });
    revalidatePath("/categories");
    return { success: true };
  } catch (error) {
    console.error("Failed to create category:", error);
    return { error: "Failed to create category" };
  }
}

export async function updateCategoryAction(id: string, userId: string, data: CategoryInput) {
  try {
    await categoryRepo.update(id, userId, data);
    revalidatePath("/categories");
    return { success: true };
  } catch (error) {
    console.error("Failed to update category:", error);
    return { error: "Failed to update category" };
  }
}

export async function deleteCategoryAction(id: string, userId: string) {
  try {
    await categoryRepo.delete(id, userId);
    revalidatePath("/categories");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete category:", error);
    return { error: "Failed to delete category" };
  }
}
