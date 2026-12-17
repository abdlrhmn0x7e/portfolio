<script lang="ts">
  import { structuredData } from "#lib/site.ts";
  let { data }: { data: Record<string, unknown> } = $props();
</script>

<svelte:head>
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- The serializer escapes HTML in the JSON payload. -->
  {@html structuredData(data)}
</svelte:head>
