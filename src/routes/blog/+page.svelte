<script lang="ts">
  import type { PageProps } from "./$types";
  import Writing from "#lib/components/Writing.svelte";
  let { data }: PageProps = $props();
</script>

<section class="index-section">
  <h1>Writing</h1>
  <Writing posts={data.posts} showDetails />
</section>
