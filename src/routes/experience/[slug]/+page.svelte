<script lang="ts">
  import type { PageProps } from "./$types";
  import ArrowLeft from "~icons/lucide/arrow-left";
  import ArrowUpRight from "~icons/lucide/arrow-up-right";
  let { data }: PageProps = $props();
  const entry = $derived(data.entry);
</script>

<article class="case-study index-section">
  <a
    class="back-link"
    href={entry.kind === "case-study"
      ? "/experience/" + entry.parent
      : entry.kind === "project"
        ? "/#projects"
        : "/#work"}
  >
    <ArrowLeft width="16" height="16" />{entry.kind === "case-study"
      ? "Back to " + entry.role
      : entry.kind === "project"
        ? "Back to projects"
        : "All experience"}
  </a>
  <h1>{entry.title}</h1>
  <p class="meta">{entry.role} · {entry.years}</p>
  <p class="lead">{entry.description}</p>
  {#each entry.sections as { heading, text } (heading)}
    <section>
      <h2>{heading}</h2>
      <p>{text}</p>
    </section>
  {/each}
  {#each data.studies as study (study.slug)}
    <a class="post" href={"/experience/" + study.slug}>
      <span>
        <strong>{study.title}</strong><span class="summary">
          {study.summary}
        </span>
      </span>
      <ArrowUpRight width="16" height="16" />
    </a>
  {/each}
  {#if entry.links.preview || entry.links.github}
    <div class="outlinks">
      {#if entry.links.preview}<a href={entry.links.preview}>
          website <ArrowUpRight width="15" height="15" />
        </a>{/if}
      {#if entry.links.github}<a href={entry.links.github}>
          source <ArrowUpRight width="15" height="15" />
        </a>{/if}
    </div>
  {/if}
  {#each data.related as post (post.slug)}
    <a class="post" href={"/blog/" + post.slug}>
      <span>{post.title}</span><ArrowUpRight width="16" height="16" />
    </a>
  {/each}
</article>
