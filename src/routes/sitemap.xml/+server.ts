import { posts } from "#lib/server/posts.ts";
import { siteOrigin } from "#lib/site.ts";
import { PROJECTS } from "#lib/work.ts";

export const prerender = true;

export function GET() {
  const paths = [
    "/",
    "/blog",
    ...posts.map(({ slug }) => "/blog/" + encodeURIComponent(slug)),
    ...PROJECTS.map(({ slug }) => "/experience/" + encodeURIComponent(slug)),
    "/terminal",
  ];
  const entries = paths.map(
    (path) => `  <url><loc>${siteOrigin}${path}</loc></url>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>
`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
}
