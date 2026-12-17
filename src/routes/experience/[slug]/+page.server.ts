import { error } from "@sveltejs/kit";
import { posts } from "#lib/server/posts.ts";
import { PROJECTS } from "#lib/work.ts";
import type { PageServerLoad } from "./$types";
export const prerender = true;
export const entries = () => PROJECTS.map(({ slug }) => ({ slug }));
export const load: PageServerLoad = ({ params }) => {
  const entry = PROJECTS.find((item) => item.slug === params.slug);
  if (!entry) error(404, "Experience not found");
  return {
    entry,
    studies: PROJECTS.filter(
      (item) => item.kind === "case-study" && item.parent === entry.slug,
    ).map(({ slug, title, summary }) => ({ slug, title, summary })),
    title: entry.title + " | Abdalrahman Mahmoud",
    description:
      entry.kind === "employment"
        ? `Abdalrahman Mahmoud’s work as ${entry.role} at ${entry.title}. ${entry.summary}.`
        : entry.summary,
    related: posts.filter((post) => post.project === entry.slug),
  };
};
