<script lang="ts">
  import { afterNavigate, goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { onDestroy, tick } from "svelte";
  import Terminal from "~icons/lucide/terminal";
  import Maximize from "~icons/lucide/maximize";
  import Minimize from "~icons/lucide/minimize";
  import { PROJECTS } from "#lib/work.ts";
  import { removeSurroundingQuotes } from "#lib/utils.ts";
  import {
    commands,
    cursors,
    directory,
    folders,
    home,
    pathOf,
    splitPath,
    suggest,
    type Directory,
  } from "./shell.ts";
  import Fastfetch from "./Fastfetch.svelte";
  import Prompt from "./Prompt.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
  const files = $derived({ projects: PROJECTS, blog: data.posts });
  type Line = {
    cwd: Directory;
    input: string;
    text?: string;
    listing?: Directory;
    display?: "help" | "fastfetch" | "image";
  };
  let lines = $state<Line[]>([]);
  let welcome = $state(true);
  let cwd = $state<Directory>("~");
  const root = $derived(cwd === "~" ? "" : "~/");
  let previous: Directory = "~";
  let caret = $state("block");
  let pending = $state<AbortController>();
  let terminal: HTMLElement;
  let screen: HTMLDivElement;
  let prompt: Prompt;
  let fullscreen = $state(false);
  let canExpand = $state(false);

  afterNavigate(() => {
    canExpand = document.fullscreenEnabled;
    if (matchMedia("(pointer: fine)").matches) prompt.focus();
  });
  onDestroy(() => pending?.abort());

  function focusScreen(event: MouseEvent) {
    const target = event.target;
    if (
      !(target instanceof Element) ||
      !screen.contains(target) ||
      target.closest("button, a, textarea, label") ||
      window.getSelection()?.toString()
    )
      return;
    prompt.focus();
  }

  async function expand() {
    if (fullscreen) await document.exitFullscreen();
    else await terminal.requestFullscreen();
    prompt.focus();
    void follow();
  }

  async function follow() {
    await tick();
    if (screen) screen.scrollTop = screen.scrollHeight;
  }

  function atBottom() {
    return screen.scrollHeight - screen.scrollTop - screen.clientHeight < 24;
  }

  function interrupt(input: string) {
    if (pending) {
      pending.abort();
      pending = undefined;
      const last = lines.at(-1)!;
      last.text = (last.text ? last.text + "\n" : "") + "^C";
    } else lines.push({ cwd, input: input + "^C" });
  }

  async function ask(line: Line, prompt: string) {
    const controller = new AbortController();
    pending = controller;
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        body: JSON.stringify({ prompt }),
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
      });
      if (!response.ok || !response.body) throw new Error("Chat unavailable");
      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done || controller.signal.aborted) break;
        const pinned = atBottom();
        line.text = (line.text ?? "") + value;
        if (pinned) await follow();
      }
      if (!line.text) throw new Error("Empty response");
    } catch {
      if (!controller.signal.aborted)
        line.text =
          "Chat is unavailable right now. Try ls projects or ls blog.";
    } finally {
      if (pending === controller) {
        const pinned = atBottom();
        pending = undefined;
        if (pinned) void follow();
      }
    }
  }

  function clear() {
    lines = [];
    welcome = false;
  }

  function run(raw: string, history: string[]) {
    if (raw === "clear") return clear();
    lines.push({ cwd, input: raw });
    if (!raw) return;
    const line = lines.at(-1)!;
    const [name] = raw.split(/\s+/, 1);
    const arg = raw.slice(name.length).trimStart();
    switch (name) {
      case "cd":
      case "ls": {
        const target =
          arg === "-"
            ? previous
            : directory(arg || (name === "cd" ? "~" : "."), cwd);
        if (!target) line.text = `${name}: no such directory: ${arg}`;
        else if (name === "ls") line.listing = target;
        else {
          previous = cwd;
          cwd = target;
          if (arg === "-") line.text = pathOf(cwd);
        }
        break;
      }
      case "cat":
      case "open": {
        const path = splitPath(arg, cwd);
        const file =
          path.dir &&
          path.dir !== "~" &&
          files[path.dir].find((item) => item.slug === path.name);
        if (!arg) line.text = `Usage: ${name} projects/gear-verse`;
        else if (!file) line.text = `${name}: no such file: ${arg}`;
        else if (name === "cat")
          line.text = file.title + "\n" + file.description;
        else if (path.dir === "blog")
          void goto(resolve("/blog/[slug]", { slug: file.slug }));
        else void goto(resolve("/experience/[slug]", { slug: file.slug }));
        break;
      }
      case "pwd":
        line.text = pathOf(cwd).replace("~", home);
        break;
      case "echo":
        line.text = removeSurroundingQuotes(arg);
        break;
      case "history":
        line.text = history
          .map((item, i) => `${String(i + 1).padStart(4)}  ${item}`)
          .join("\n");
        break;
      case "cursor":
        if (cursors.some((shape) => shape === arg))
          caret = arg === "underline" ? "underscore" : arg;
        else line.text = "Usage: cursor " + cursors.join(" | ");
        break;
      case "help":
      case "fastfetch":
        line.display = name;
        break;
      case "date":
        line.text = new Date().toString();
        break;
      case "flip":
        line.text = Math.random() < 0.5 ? "Heads" : "Tails";
        break;
      case "exit":
        void goto(resolve("/"));
        break;
      case "rm":
        if (arg === "-rf /") line.display = "image";
        else line.text = "Permission denied";
        break;
      case "ai":
        if (arg) void ask(line, arg);
        else line.text = "Try ai What does Abdalrahman work on?";
        break;
      default:
        line.text = `${name}: command not found. ${suggest(name)}`;
    }
  }
</script>

<svelte:window onclick={focusScreen} />
<svelte:document
  onfullscreenchange={() =>
    (fullscreen = document.fullscreenElement === terminal)}
/>

<section aria-label="Terminal" class="terminal" bind:this={terminal}>
  <div class="bar">
    <Terminal width="16" height="16" />
    <h1>
      <span class="sr-only">Terminal — </span>abdlrhmn0x7e@portfolio<span>
        :{pathOf(cwd)}
      </span>
    </h1>
    {#if canExpand}
      <button
        type="button"
        onclick={expand}
        aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
      >
        {#if fullscreen}<Minimize width="15" height="15" />{:else}<Maximize
            width="15"
            height="15"
          />{/if}
      </button>
    {/if}
  </div>
  <div class="screen" bind:this={screen}>
    {#if welcome}
      <Fastfetch />
      <div class="shortcuts">
        {#each ["ls " + root + "projects", "ls " + root + "blog", "help"] as action (action)}
          <button disabled={!!pending} onclick={() => prompt.submit(action)}>
            {action}
          </button>
        {/each}
      </div>
    {/if}
    <div role="log" aria-label="Terminal output">
      {#each lines as line, i (i)}
        <div class="line">
          <p class="command">
            <strong>{pathOf(line.cwd)} <span>❯</span></strong>
            {line.input}
          </p>
          {#if line.listing === "~"}
            <div class="folders">
              {#each folders as folder (folder)}
                <button
                  disabled={!!pending}
                  onclick={() => prompt.submit("cd " + root + folder)}
                >
                  {folder}/
                </button>
              {/each}
            </div>
          {:else if line.listing === "projects"}
            <ul class="projects">
              {#each PROJECTS as entry (entry.slug)}
                <li>
                  <a href={"/experience/" + entry.slug}>{entry.slug}</a>
                  <span>
                    {entry.kind === "case-study"
                      ? entry.role + " / "
                      : ""}{entry.title}
                  </span>
                  {#if entry.links.github}<a href={entry.links.github}>
                      source
                    </a>{/if}
                  {#if entry.links.preview}<a href={entry.links.preview}>
                      website
                    </a>{/if}
                </li>
              {/each}
            </ul>
          {:else if line.listing === "blog"}
            <ul>
              {#each data.posts as post (post.slug)}
                <li>
                  <a href={"/blog/" + post.slug}>{post.slug}</a><span>
                    {post.title}
                  </span>
                </li>
              {/each}
            </ul>
          {:else if line.display === "help"}
            <dl>
              {#each commands as [usage, description] (usage)}
                <dt>{usage}</dt>
                <dd>{description}</dd>
              {/each}
            </dl>
            <p class="hints">
              Tab complete · ↑ ↓ history · ^C interrupt · ^L clear<br />^A / ^E
              start / end · ^U / ^K cut · ^Y paste cut text
            </p>
          {:else if line.display === "fastfetch"}
            <Fastfetch />
          {:else if line.display === "image"}
            <img alt="It's OK" src="/images/its-ok.png" width="220" />
          {:else if line.text !== undefined}
            <p class="output">{line.text}</p>
          {:else if pending && i === lines.length - 1}
            <p>Thinking…</p>
          {/if}
        </div>
      {/each}
    </div>
    <Prompt
      bind:this={prompt}
      {cwd}
      {files}
      {caret}
      pending={!!pending}
      {run}
      {interrupt}
      {clear}
      {follow}
    />
  </div>
</section>

<style>
  :global(.site:has(.terminal)) {
    width: min(800px, calc(100% - 40px));
  }
  .terminal {
    --prompt: #ac4e12;
    display: flex;
    flex-direction: column;
    height: clamp(330px, 100dvh - 228px, 780px);
    background: var(--background);
    border: 1px solid var(--border);
    border-radius: 5px;
    overflow: hidden;
    font: 450 14px/1.55 var(--font-mono);
    letter-spacing: 0;
    color: var(--foreground);
  }
  :global(.dark) .terminal {
    --prompt: #ffb461;
    background: #100c19;
  }
  .terminal:fullscreen {
    height: 100%;
    border: none;
    border-radius: 0;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 1ch;
    padding: 0 14px;
    min-height: 38px;
    color: var(--muted-foreground);
    background: color-mix(in srgb, var(--muted) 60%, transparent);
    border-bottom: 1px solid var(--border);
    font-size: 12px;
  }
  .bar h1 {
    margin-right: auto;
  }
  .bar h1 span,
  strong,
  dt {
    color: var(--primary);
  }
  .bar button {
    padding: 10px;
    margin-right: -10px;
  }
  .screen {
    padding: 18px 20px;
    overflow-y: auto;
    overflow-wrap: anywhere;
    overscroll-behavior: contain;
    flex: 1;
    cursor: text;
    scrollbar-width: thin;
    scrollbar-color: var(--border) transparent;
  }
  button,
  a {
    cursor: pointer;
    transition: color 400ms steps(4);
  }
  button:hover,
  a:hover {
    color: var(--ink);
    transition-duration: 80ms;
  }
  .shortcuts,
  .folders,
  li {
    display: flex;
    flex-wrap: wrap;
    column-gap: 2ch;
  }
  .shortcuts {
    margin-block: 0.75em 1.25em;
    column-gap: 3ch;
  }
  .shortcuts button,
  a,
  .folders {
    color: var(--primary);
  }
  a,
  .shortcuts button {
    text-decoration: underline;
    text-decoration-color: var(--border);
    text-underline-offset: 3px;
  }
  a:hover,
  .shortcuts button:hover {
    text-decoration-color: currentColor;
  }
  .command,
  .output {
    white-space: pre-wrap;
  }
  .command {
    color: var(--ink);
  }
  strong {
    font-weight: 600;
  }
  strong span {
    color: var(--prompt);
  }
  .line:has(> :nth-child(2)) {
    margin-bottom: 0.65em;
  }
  li,
  .hints {
    color: var(--muted-foreground);
  }
  @media (min-width: 601px) {
    ul {
      display: grid;
      grid-template-columns: max-content 1fr;
      column-gap: 2ch;
    }
    .projects {
      grid-template-columns: max-content 1fr auto auto;
    }
    li {
      display: grid;
      grid-template-columns: subgrid;
      grid-column: 1 / -1;
    }
    li a {
      justify-self: start;
    }
  }
  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: 3ch;
  }
  .hints {
    margin-top: 1em;
  }
  @media (max-width: 600px) {
    .terminal {
      font-size: 13px;
      height: max(360px, 100dvh - 200px);
    }
    .screen {
      padding: 12px;
    }
    .bar {
      font-size: 11px;
      padding-inline: 10px;
    }
    li {
      margin-bottom: 0.5em;
    }
    li span {
      flex-basis: 100%;
    }
    dl {
      column-gap: 1ch;
    }
  }
</style>
