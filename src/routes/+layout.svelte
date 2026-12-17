<script lang="ts">
  import "@fontsource-variable/geist-mono";
  import "@fontsource/jersey-10/latin-400.css";
  import "../styles/globals.css";
  import "../styles/portfolio.css";
  import { author, siteOrigin } from "#lib/site.ts";
  import { page } from "$app/state";
  import DragonPrint from "#lib/components/DragonPrint.svelte";
  import ThemeToggle from "#lib/components/ThemeToggle.svelte";
  import ArrowUpRight from "~icons/lucide/arrow-up-right";
  import Terminal from "~icons/lucide/terminal";
  import ArrowUp from "~icons/lucide/arrow-up";
  import type { LayoutProps } from "./$types";
  let { children }: LayoutProps = $props();
  const url = $derived(siteOrigin + page.url.pathname);
  const title = $derived(
    page.data.title ?? `${author.name} — ${author.jobTitle}`,
  );
  const description = $derived(
    page.data.description ??
      "Software Engineer in Alexandria, Egypt. I lead software engineering at FirstImpact Med and Synergex Med, building patient intake and clinical review tools.",
  );
  const image = $derived(
    siteOrigin + (page.data.thumbnail ?? "/opengraph-image.png"),
  );
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="author" content={author.name} />
  <meta name="description" content={description} />
  <link rel="canonical" href={url} />
  <meta
    property="og:type"
    content={page.data.published ? "article" : "website"}
  />
  <meta property="og:site_name" content={author.name} />
  <meta property="og:url" content={url} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:image" content={image} />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content={image} />
</svelte:head>

<a href="#main" class="skip">Skip to content</a>
<DragonPrint />
<div class="site">
  <header class="masthead">
    <a href="/" class="wordmark" aria-label="Abdalrahman Mahmoud, home">
      <img src="/four-star.svg" alt="" width="28" height="28" />
      <span>abdlrhmn0x7e</span>
      <span class="mobile-mark" lang="ja" aria-hidden="true">四星球</span>
    </a>
    <nav aria-label="Main">
      <a href="/#work">work</a>
      <a href="/blog">writing</a>
      <a href="mailto:abdalrahman.vim@gmail.com">
        email<ArrowUpRight width="14" height="14" />
      </a>
    </nav>
    <ThemeToggle />
  </header>
  <main id="main">{@render children()}</main>
  <footer class="colophon">
    <span>© {new Date().getFullYear()} Abdalrahman Mahmoud</span>
    <a href="/terminal"><Terminal width="15" height="15" />terminal</a>
    <a href="#top">top <ArrowUp width="14" height="14" /></a>
  </footer>
</div>
