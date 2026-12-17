import type { Plugin } from "vite";
import { parse } from "yaml";
import { unified } from "unified";
import markdown from "remark-parse";
import gfm from "remark-gfm";
import toc from "remark-toc";
import rehype from "remark-rehype";
import slug from "rehype-slug";
import prettyCode from "rehype-pretty-code";
import stringify from "rehype-stringify";
import { createCssVariablesTheme } from "shiki";

// Compile trusted, local posts at build time to keep Shiki out of the app.
export function articles(): Plugin {
  const theme = createCssVariablesTheme({ name: "portfolio" });
  const compiler = unified()
    .use(markdown)
    .use(gfm)
    .use(toc)
    .use(rehype)
    .use(slug)
    .use(prettyCode, {
      theme: { ...theme, settings: theme.tokenColors ?? [] },
      keepBackground: false,
      bypassInlineCode: true,
    })
    .use(stringify);
  return {
    name: "portfolio-articles",
    enforce: "pre",
    async transform(source, id) {
      if (!id.endsWith(".md") || !id.includes("/src/content/blogs/")) return;
      const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(source);
      if (!match) this.error("Missing article frontmatter");
      const metadata = parse(match[1]);
      const sections = source
        .slice(match[0].length)
        .split(/^<!-- demo: ([\w-]+) -->\r?$/m);
      const blocks = await Promise.all(
        sections.map(async (section, index) => {
          if (index % 2 === 0)
            return { html: String(await compiler.process(section)) };
          if (section !== "decode" && section !== "memory")
            this.error("Unknown article demo: " + section);
          return { demo: section };
        }),
      );
      return {
        code: "export default " + JSON.stringify({ metadata, blocks }),
        map: null,
      };
    },
  };
}
