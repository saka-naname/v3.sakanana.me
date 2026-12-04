import { getCollection } from "astro:content";

import { isPublicContentEntry } from "../../utils/content";
import type { WorkEntry } from "./work-card";

export const maxFeaturedWorks = 4;

export async function getFeaturedWorks(): Promise<WorkEntry[]> {
  const allWorks = await getCollection("work");
  const workById = new Map(allWorks.map((work) => [work.id, work]));
  const [worksCuration] = await getCollection("worksCuration");

  return (worksCuration?.data.featured ?? [])
    .map(({ id }) => {
      const work = workById.get(id);
      if (!work) {
        throw new Error(`Featured work not found: ${id}`);
      }

      return work;
    })
    .filter(isPublicContentEntry)
    .slice(0, maxFeaturedWorks);
}
