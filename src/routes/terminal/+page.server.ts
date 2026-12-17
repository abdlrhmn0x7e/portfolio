import { posts } from "#lib/server/posts.ts";
export const prerender = true;
export const load = () => ({
  title: "Interactive Terminal — Abdalrahman Mahmoud",
  description:
    "Explore Abdalrahman Mahmoud’s projects and writing from a browser terminal. Type help to see commands or ask the AI assistant about his engineering work.",
  posts,
});
