"use server";

import { PersonRepository } from "@/repositories/person.repository";
import { revalidatePath } from "next/cache";

const personRepo = new PersonRepository();

interface PersonInput {
  name: string;
  phoneNumber?: string;
}

export async function createPersonAction(userId: string, data: PersonInput) {
  try {
    await personRepo.create({
      ...data,
      userId,
    });
    revalidatePath("/persons");
    return { success: true };
  } catch (error) {
    console.error("Failed to create person:", error);
    return { error: "Failed to create person" };
  }
}

export async function updatePersonAction(id: string, userId: string, data: PersonInput) {
  try {
    await personRepo.update(id, userId, data);
    revalidatePath("/persons");
    return { success: true };
  } catch (error) {
    console.error("Failed to update person:", error);
    return { error: "Failed to update person" };
  }
}

export async function deletePersonAction(id: string, userId: string) {
  try {
    await personRepo.delete(id, userId);
    revalidatePath("/persons");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete person:", error);
    return { error: "Failed to delete person" };
  }
}
