export type Post = {
  title: string;
  description: string;
  date: string;
  workDate?: string;
  readingTime: number;
  project?: string;
  thumbnail?: string;
  slug: string;
};

type Article = {
  metadata: Omit<Post, "slug">;
  blocks: ({ html: string } | { demo: "decode" | "memory" })[];
};
const files = import.meta.glob<Article>("../../content/blogs/*.md", {
  eager: true,
  import: "default",
});
export const posts: Post[] = Object.entries(files)
  .map(([path, { metadata }]) => ({
    ...metadata,
    slug: path.split("/").pop()!.slice(0, -3),
  }))
  .sort(
    (a, b) =>
      (b.workDate ?? b.date).localeCompare(a.workDate ?? a.date) ||
      Number(!!a.workDate) - Number(!!b.workDate) ||
      a.title.localeCompare(b.title),
  );

export function article(slug: string) {
  const post = posts.find((post) => post.slug === slug);
  if (!post) return;
  return { post, blocks: files[`../../content/blogs/${slug}.md`].blocks };
}
