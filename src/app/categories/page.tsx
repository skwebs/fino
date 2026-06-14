import { CategoryRepository } from "@/repositories/category.repository";
import CategoriesPageClient from "./CategoriesPageClient";

const USER_ID = "default-user-id";

export default async function CategoriesPage() {
  const categoryRepo = new CategoryRepository();
  const categories = await categoryRepo.findAllByUserId(USER_ID);

  return <CategoriesPageClient categories={categories} />;
}
