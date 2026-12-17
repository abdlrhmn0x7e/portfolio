<script lang="ts">
  import { page } from "$app/state";
</script>

<svelte:head>
  <title>{page.status} | Abdalrahman Mahmoud</title><meta
    name="robots"
    content="noindex"
  />
</svelte:head>
<section class="index-section notes">
  <h1>{page.status}</h1>
  <p>{page.error?.message}</p>
  <a href="/">Back home</a>
</section>
