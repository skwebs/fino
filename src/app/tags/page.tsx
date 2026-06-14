import { TagRepository } from "@/repositories/tag.repository";
import TagsPageClient from "./TagsPageClient";

const USER_ID = "default-user-id";

export default async function TagsPage() {
  const tagRepo = new TagRepository();
  const tags = await tagRepo.findAllByUserId(USER_ID);

  return <TagsPageClient tags={tags} />;
}
