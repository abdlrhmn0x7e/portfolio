import { error } from "@sveltejs/kit";
import { article, posts } from "#lib/server/posts.ts";
import { PROJECTS } from "#lib/work.ts";
import type { PageServerLoad } from "./$types";
export const prerender = true;
export const entries = () => posts.map(({ slug }) => ({ slug }));
export const load: PageServerLoad = ({ params }) => {
  const found = article(params.slug);
  if (!found) error(404, "Article not found");
  const { post } = found;
  const entry = PROJECTS.find((item) => item.slug === post.project);
  return {
    ...found,
    title: post.title + " | Abdalrahman Mahmoud",
    published: post.date,
    description: post.description,
    thumbnail: post.thumbnail,
    project: entry && { slug: entry.slug, title: entry.title },
  };
};
