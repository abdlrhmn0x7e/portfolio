<script lang="ts">
  import type { Post } from "#lib/server/posts.ts";
  import { formatDate } from "#lib/date.ts";
  import ArrowUpRight from "~icons/lucide/arrow-up-right";
  let { posts, showDetails = false }: { posts: Post[]; showDetails?: boolean } =
    $props();
</script>

{#each posts as post, i (post.slug)}
  <div class="writing-entry">
    {#if showDetails && post.date !== posts[i - 1]?.date}
      <time class="writing-date" datetime={post.date}>
        {formatDate(post.date, true)}
      </time>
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
