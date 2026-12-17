import { posts } from "#lib/server/posts.ts";
export const prerender = true;
export const load = () => ({
  title: "Writing — Abdalrahman Mahmoud",
  description:
    "Field notes by Abdalrahman Mahmoud on working with AI coding agents, running NixOS alongside a MacBook, and moving Gear Verse to SvelteKit.",
  posts,
});
