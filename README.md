# Abdalrahman Mahmoud

[My portfolio](https://www.abdlrhmn.dev) covers my engineering work, side projects and writing. Built with Svelte 5, SvelteKit 3, TypeScript, Vite 8 and Tailwind CSS 4.

## Local development

Run `bun install --frozen-lockfile` and `bun dev`, then open [localhost:5173](http://localhost:5173). Run `bun run check`, `bun run lint` and `bun run build` before publishing.

All settings in [.env.example](.env.example) are optional. Copy it to `.env.local` to override them.

- `GITHUB_PERSONAL_ACCESS_TOKEN` enables hourly updates to the GitHub activity calendar. When GitHub is unavailable or the token is missing, the page uses the daily counts in [activity.json](src/content/activity.json).
- `GOOGLE_GENERATIVE_AI_API_KEY` enables the AI command at [the terminal](http://localhost:5173/terminal). The other commands work offline.

## Updating the site

- Edit the [introduction](src/routes/+page.svelte) and [work entries](src/lib/work.ts). The terminal and chat assistant use the same project list.
- Add posts in [src/content/blogs](src/content/blogs). The homepage and writing index read the Markdown frontmatter. Set `date` to the publication date. For retrospective notes, set `workDate` to the date of the work to place the article on the timeline. Set `project` to the matching work slug to link the article and the experience page.
- Replace [the résumé PDF](static/assets/abdalrahman-mahmoud-resume.pdf) directly. Keep the filename so existing download links continue to work.
- The banner uses [the image from my GitHub profile](https://i.pinimg.com/1200x/06/f6/5d/06f65dd45a7a483d09a1423c397d5395.jpg). Click or tap to reveal the original colors. Hover over work to reveal a second print. Run `node scripts/print-art.mjs` after changing the source artwork to regenerate the dithered prints. The three section links use a subset of [DotGothic16](static/fonts/OFL.txt).
- The color palettes are in [globals.css](src/styles/globals.css). The layout and artwork are styled in [portfolio.css](src/styles/portfolio.css).

## Deployment

Vercel runs `bun run build` with `@sveltejs/adapter-vercel`. The writing, experience and terminal routes are prerendered. The homepage and chat endpoint run on Node.js 22. Keep the optional API keys in the Vercel project environment. The canonical domain is [www.abdlrhmn.dev](https://www.abdlrhmn.dev).
