import { sveltekit } from "@sveltejs/kit/vite";
import adapter from "@sveltejs/adapter-vercel";
import tailwindcss from "@tailwindcss/vite";
import Icons from "unplugin-icons/vite";
import { defineConfig } from "vite";
import { articles } from "./scripts/articles.ts";

export default defineConfig({
  plugins: [
    articles(),
    tailwindcss(),
    Icons({ compiler: "svelte", scale: 1 }),
    sveltekit({ adapter: adapter({ runtime: "nodejs22.x" }) }),
  ],
});
