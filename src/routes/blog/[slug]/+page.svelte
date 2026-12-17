<script lang="ts">
  import "#lib/components/blog/lab.css";
  import DecodeDemo from "#lib/components/blog/DecodeDemo.svelte";
  import MemoryDemo from "#lib/components/blog/MemoryDemo.svelte";
  import { author, siteOrigin } from "#lib/site.ts";
  import StructuredData from "#lib/components/StructuredData.svelte";
  import type { PageProps } from "./$types";
  import ArrowLeft from "~icons/lucide/arrow-left";
  import { formatDate } from "#lib/date.ts";
  let { data }: PageProps = $props();
  const post = $derived(data.post);
  const url = $derived(siteOrigin + "/blog/" + post.slug);
</script>

<svelte:head>
  <meta property="article:published_time" content={post.date} />
</svelte:head>
<StructuredData
  data={{
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    author,
    url,
    mainEntityOfPage: url,
    image: post.thumbnail ? siteOrigin + post.thumbnail : undefined,
  }}
/>

<article class="index-section essay [overflow-wrap:anywhere]">
  <header class="mb-8">
    <a class="back-link" href="/blog">
      <ArrowLeft width="15" height="15" /> All writing
    </a>
    <h1 class="mt-6">{post.title}</h1>
    <p class="text-muted-foreground text-sm">
      <a rel="author" href="/">{author.name}</a> ·
      {#if post.workDate}
        Notes from <time datetime={post.workDate}>
          {formatDate(post.workDate)}
        </time>
      {:else}
        <time datetime={post.date}>{formatDate(post.date)}</time>
      {/if}
      · {post.readingTime}
      min read
      {#if data.project}
        · <a
          href={"/experience/" + data.project.slug}
          class="text-primary underline underline-offset-4"
        >
          {data.project.title}
        </a>{/if}
    </p>
    {#if post.thumbnail}
      <img
        src={post.thumbnail}
        alt=""
        width="750"
        height="500"
        class="mt-6 h-auto w-full"
      />
    {/if}
  </header>
  <div
    class="prose prose-hr:border-accent prose-blockquote:border-primary prose-kbd:text-foreground prose-tr:border-border prose-tr:text-muted-foreground marker:text-muted-foreground prose-headings:text-foreground prose-p:text-muted-foreground prose-strong:text-foreground prose-li:text-muted-foreground prose-a:text-primary prose-ul:text-muted-foreground prose-ol:text-muted-foreground prose-blockquote:text-muted-foreground prose-table:border-border max-w-none"
  >
    {#each data.blocks as block, i (post.slug + i)}
      {#if "html" in block}
        <!-- eslint-disable-next-line svelte/no-at-html-tags -- Compiled from repository Markdown at build time. -->
        {@html block.html}
      {:else if block.demo === "decode"}
        <DecodeDemo />
      {:else if block.demo === "memory"}
        <MemoryDemo />
      {/if}
    {/each}
  </div>
  {#if post.workDate}
    <footer
      class="mt-10 border-t border-dashed border-border pt-4 text-sm text-muted-foreground"
    >
      Published <time datetime={post.date}>{formatDate(post.date, true)}</time>
    </footer>
  {/if}
</article>
