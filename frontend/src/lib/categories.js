import "server-only";
import { api } from "./api";

// Categories rarely change, so Next.js keeps them for 5 minutes.
// After changing one, call updateTag("categories") in the action
const next = { revalidate: 300, tags: ["categories"] };

export async function getCategories() {
  const { data } = await api("/categories?sort=name&limit=50", { next });
  return data;
}

export async function getSubcategories() {
  const { data } = await api("/subcategories?sort=name&limit=100", { next });
  return data;
}
