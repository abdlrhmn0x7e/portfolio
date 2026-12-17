<script lang="ts">
  import type { Post } from "#lib/server/posts.ts";
  import { formatDate } from "#lib/date.ts";
  import ArrowUpRight from "~icons/lucide/arrow-up-right";
  let { posts, showDetails = false }: { posts: Post[]; showDetails?: boolean } =
    $props();
</script>

{#each posts as post (post.slug)}
  <div class="writing-entry">
    {#if showDetails}
      {@const date = post.workDate ?? post.date}
      <div class="writing-date">
        {post.workDate ? "Notes from" : "Published"}
        <time datetime={date}>{formatDate(date, true)}</time>
      </div>
    {/if}
    <a class="post" href={"/blog/" + post.slug}>
      <span>
        <strong>{post.title}</strong>{#if showDetails}<span class="summary">
            {post.description}
          </span>{/if}
      </span>
      <span class="year">{post.readingTime} min</span>
      <ArrowUpRight width="16" height="16" />
    </a>
  </div>
{/each}
