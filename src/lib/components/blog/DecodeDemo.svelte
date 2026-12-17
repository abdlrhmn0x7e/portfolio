<script lang="ts">
  import { onMount } from "svelte";
  const prompt = ["Show", "changed", "files"];
  const generated = ["git", " diff", " --", "name", "-only"];
  const pieces = [...prompt, ...generated.slice(0, -1)];
  let step = $state(1);
  let ready = $state(false);
  onMount(() => {
    ready = true;
  });
  const length = $derived(prompt.length + step);
  const reused = $derived(step === 0 ? 0 : length - 1);
  const total = $derived(((step + 1) * (prompt.length + length)) / 2);
  const command = $derived(generated.slice(0, step + 1).join(""));
</script>

<section class="not-prose kv-lab" aria-label="KV cache decoding demonstration">
  <div class="line">
    <span class="tag">01 · Token by token</span>
    <span class="hint">
      {step === 0 ? "Prefill" : "Decode " + step} · {step + 1}/5
    </span>
  </div>
  <div class="output" aria-live="polite" aria-atomic="true">
    <span aria-hidden="true">$</span>
    {command}<span class="cursor" aria-hidden="true"></span>
  </div>
  {#each [false, true] as cached (cached)}
    {@const computed = cached ? length - reused : length}
    <div class="line">
      <span>{cached ? "With KV cache" : "Without cache"}</span>
      <span class="hint">
        {computed} computed{#if cached}
          · {reused} reused{/if}
      </span>
    </div>
    <div class="tokens">
      {#each pieces as piece, index (index)}
        {#if index < length}
          <span class:reuse={cached && index < reused}>{piece}</span>
        {:else}
          <span class="empty" aria-hidden="true"></span>
        {/if}
      {/each}
    </div>
  {/each}
  <div class="legend"><span>Computed this pass</span><span>Reused</span></div>
  <div class="total">
    <span>Positions processed so far</span>
    <span><b>{total}</b> without · <b>{length}</b> with</span>
  </div>
  <p class="explain">
    {#if step === 0}
      The prompt produces <b>git</b>. Both runs process the same three
      positions.
    {:else}
      Feed in <b>{generated[step - 1].trim()}</b> to predict
      <b>{generated[step].trim()}</b>. The new query sees {length} keys. {reused}
      were saved on earlier passes.
    {/if}
  </p>
  <div class="controls">
    <button
      type="button"
      disabled={!ready || step === 0}
      onclick={() => step--}
    >
      ← Back
    </button>
    <button
      type="button"
      disabled={!ready}
      onclick={() => (step = step === generated.length - 1 ? 0 : step + 1)}
    >
      {step === generated.length - 1 ? "Restart ↺" : "Next token →"}
    </button>
  </div>
  <noscript>
    Enable JavaScript to step through the other predictions.
  </noscript>
</section>

<style>
  .output {
    background: var(--background);
    margin: 16px 0 20px;
    padding: 12px;
    color: var(--ink);
    font-size: clamp(14px, 3.7vw, 17px);
  }
  .output span {
    color: var(--primary);
  }
  .cursor {
    display: inline-block;
    width: 0.55em;
    height: 1.1em;
    vertical-align: -0.18em;
    margin-left: 3px;
    background: currentColor;
  }
  .tokens {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 4px;
    margin: 6px 0 18px;
  }
  .tokens span {
    text-align: center;
    background: var(--primary);
    color: var(--background);
    font-weight: 600;
    padding: 10px 0;
    font-size: clamp(11px, 2vw, 13px);
  }
  .tokens .empty {
    background: transparent;
    border: 1px dashed var(--border);
  }
  .tokens .reuse,
  .legend span + span::before {
    background: repeating-linear-gradient(
      135deg,
      var(--muted) 0 3px,
      var(--border) 3px 4px
    );
    box-shadow: inset 0 0 0 1px var(--border);
    color: var(--ink);
  }
  .legend {
    display: flex;
    gap: 6px 16px;
    flex-wrap: wrap;
    color: var(--muted-foreground);
    font-size: 12px;
  }
  .legend span::before {
    content: "";
    display: inline-block;
    background: var(--primary);
    width: 12px;
    height: 12px;
    margin-right: 6px;
    vertical-align: -1px;
  }
  .explain {
    min-height: 3.2em;
    margin: 10px 0 16px;
    color: var(--muted-foreground);
  }
  .controls {
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
  button:last-child {
    background: var(--primary);
    color: var(--background);
    border-color: var(--primary);
  }
  @media (max-width: 600px) {
    .tokens {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      grid-template-rows: repeat(2, 33px);
      margin-bottom: 12px;
    }
    .tokens span {
      padding: 7px 0;
    }
    .explain {
      min-height: 4.8em;
    }
  }
</style>
