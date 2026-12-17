<script lang="ts">
  import { onMount } from "svelte";
  const layers = 32;
  const headDim = 128;
  const bytes = 2;
  const budget = 24;
  let power = $state(13);
  let heads = $state(8);
  let requests = $state(1);
  let ready = $state(false);
  onMount(() => {
    ready = true;
  });
  const tokens = $derived(2 ** power);
  const perToken = $derived(2 * layers * heads * headDim * bytes);
  const perRequest = $derived((perToken * tokens) / 2 ** 30);
  const total = $derived(perRequest * requests);
  function size(gib: number) {
    return gib < 1 ? gib * 1024 + " MiB" : gib + " GiB";
  }
</script>

<section class="not-prose kv-lab" aria-label="KV cache memory calculator">
  <div class="line">
    <span class="tag">02 · Cache memory</span>
    <span class="hint">FP16 · 32 layers · width 128</span>
  </div>
  <label class="slider">
    <span class="line">
      <span>Tokens per request</span><b>{tokens.toLocaleString("en-US")}</b>
    </span>
    <input
      type="range"
      min="10"
      max="17"
      step="1"
      bind:value={power}
      disabled={!ready}
      aria-valuetext={tokens.toLocaleString("en-US") + " tokens"}
    />
    <span class="line hint"><span>1,024</span><span>131,072</span></span>
  </label>
  <div class="options">
    <fieldset>
      <legend>KV heads</legend>
      <div>
        {#each [1, 8, 32] as number (number)}
          <button
            type="button"
            aria-pressed={heads === number}
            disabled={!ready}
            onclick={() => (heads = number)}
          >
            {number}
          </button>
        {/each}
      </div>
    </fieldset>
    <fieldset>
      <legend>Parallel requests</legend>
      <div>
        {#each [1, 2, 4, 8] as number (number)}
          <button
            type="button"
            aria-pressed={requests === number}
            disabled={!ready}
            onclick={() => (requests = number)}
          >
            {number}
          </button>
        {/each}
      </div>
    </fieldset>
  </div>
  <div class="total" aria-live="polite" aria-atomic="true">
    <span>
      {perToken / 1024} KiB per token · {size(perRequest)} per request
    </span>
    <b>{size(total)} total</b>
  </div>
  <div class="gauge" aria-hidden="true">
    {#each Array(budget).keys() as i (i)}
      <span style:--fill={Math.min(1, Math.max(0, total - i)) * 100 + "%"}
      ></span>
    {/each}
  </div>
  <div class="line hint">
    <span>24 GiB GPU</span>
    <span>
      {total > budget
        ? size(total - budget) + " over capacity"
        : size(budget - total) + " left for everything else"}
    </span>
  </div>
  <p class="hint">
    Full attention, independent sequences, no shared pages. This counts only
    keys and values. Weights, temporary buffers and allocator overhead also need
    memory.
  </p>
  <noscript>Enable JavaScript to change the model and request sizes.</noscript>
</section>

<style>
  .slider {
    display: block;
    margin: 1.3rem 0 1rem;
  }
  input {
    width: 100%;
    display: block;
    accent-color: var(--primary);
    cursor: pointer;
    height: 28px;
    margin: 2px 0;
  }
  .options {
    display: grid;
    grid-template-columns: 3fr 4fr;
    gap: 16px 24px;
  }
  fieldset {
    min-width: 0;
    padding: 0;
    border: none;
  }
  legend {
    margin-bottom: 6px;
  }
  fieldset div {
    display: flex;
    gap: 4px;
  }
  button {
    flex: 1;
    padding-inline: 0;
  }
  [aria-pressed="true"] {
    background: var(--primary);
    color: var(--background);
    border-color: var(--primary);
  }
  .total b {
    font-size: 17px;
  }
  .gauge {
    display: flex;
    gap: 3px;
    margin: 12px 0 6px;
  }
  .gauge span {
    height: 22px;
    flex: 1;
    background: linear-gradient(
      to right,
      var(--primary) var(--fill),
      var(--border) var(--fill)
    );
  }
  p {
    margin-top: 1rem;
  }
  @media (max-width: 475px) {
    .options {
      grid-template-columns: 1fr;
    }
    .gauge {
      gap: 2px;
    }
  }
</style>
