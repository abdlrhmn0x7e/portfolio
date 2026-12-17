<script lang="ts">
  import { author } from "#lib/site.ts";
</script>

<div class="fetch">
  <pre aria-hidden="true">      ▄█████▄
   ▄██<b>▀▀▀</b>██████▄
  ██<b>▀</b>███<i>★</i>████████
 ████████████████<em>█</em>
 ███<i>★</i>███████<i>★</i>████<em>█</em>
 ███████████████<em>██</em>
  ██████<i>★</i>██████<em>██</em>
   ▀████████<em>███▀</em>
      <em>▀█████▀</em></pre>
  <div>
    <strong>{author.name}</strong>
    <p>{author.jobTitle}</p>
    <p class="rule" aria-hidden="true">───────────────────</p>
    <p><b>OS</b> NixOS / Hyprland</p>
    <p><b>Shell</b> zsh / tmux</p>
    <p><b>Editor</b> Neovim</p>
    <div class="palette" aria-hidden="true">
      {#each ["#54476b", "#dc8199", "#9fcf9b", "#ffbb60", "#93b4ef", "#c5a1ff", "#9ad8de", "#ebe2fb"] as color (color)}
        <span style:background={color}></span>
      {/each}
    </div>
  </div>
</div>

<style>
  .fetch {
    display: flex;
    align-items: center;
    gap: 3ch;
    margin-block: 0.4em 1em;
    line-height: 1.45;
  }
  strong,
  b {
    color: var(--primary);
    font-weight: 600;
  }
  .rule {
    color: var(--border);
  }
  pre {
    color: #ffa633;
    font: 1em/1 var(--font-mono);
    user-select: none;
  }
  pre b {
    color: #fff3c3;
    background: #ffa633;
  }
  pre em {
    color: #df681f;
    font-style: normal;
  }
  pre i {
    background: #ffa633;
    font: inherit;
    vertical-align: top;
    display: inline-block;
    width: 1ch;
    text-align: center;
    position: relative;
    color: transparent;
  }
  pre i::before {
    content: "★";
    color: #ac3414;
    position: absolute;
    inset: 0 -1ch;
    font: 1.25em/0.8 sans-serif;
  }
  .palette {
    display: flex;
    margin-top: 0.6em;
  }
  .palette span {
    width: 2ch;
    height: 1em;
  }
  @media (max-width: 540px) {
    .fetch {
      gap: 1ch;
      font-size: 12px;
    }
    pre {
      font-size: clamp(7px, 2.3vw, 11px);
    }
  }
  @media (max-width: 355px) {
    pre {
      display: none;
    }
  }
</style>
