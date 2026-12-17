<script lang="ts">
  import { tick, onDestroy } from "svelte";
  import Terminal from "~icons/lucide/terminal";
  import Reset from "~icons/lucide/list-restart";
  import {
    TERMINAL_COMMANDS,
    DIRECTORIES,
    HOUSE_ASCII_ART,
    NEOFETCH_INFO,
  } from "#lib/constants.ts";
  import { PROJECTS } from "#lib/work.ts";
  import { levenshtein, removeSurroundingQuotes } from "#lib/utils.ts";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
  type Directory = (typeof DIRECTORIES)[number];
  type Line = {
    cwd: Directory;
    input: string;
    text?: string;
    listing?: Directory;
    display?: "help" | "fastfetch" | "image";
  };
  let lines = $state<Line[]>([]);
  let cwd = $state<Directory>("~");
  let previous: Directory = "~";
  let command = $state("");
  let caret = $state("");
  let input: HTMLInputElement;
  const history: string[] = [];
  let cursor = 0;
  let pending = $state<AbortController>();
  onDestroy(() => pending?.abort());

  function closest(value: string, choices: readonly string[]) {
    return choices.reduce((best, option) =>
      levenshtein(value, option) < levenshtein(value, best) ? option : best,
    );
  }

  function keydown(event: KeyboardEvent) {
    if (event.ctrlKey && event.key === "l") {
      event.preventDefault();
      lines = [];
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      cursor = Math.max(
        0,
        Math.min(history.length, cursor + (event.key === "ArrowUp" ? -1 : 1)),
      );
      command = history[cursor] ?? "";
      tick().then(() =>
        input.setSelectionRange(command.length, command.length),
      );
    }
  }

  async function ask(line: Line, prompt: string) {
    const controller = new AbortController();
    pending = controller;
    line.text = "Thinking…";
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
      let answer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += value;
        line.text = answer;
        await scroll();
      }
      if (!answer) throw new Error("Empty response");
    } catch {
      line.text =
        "Chat is unavailable right now. You can still explore with ls projects or ls blog.";
    } finally {
      pending = undefined;
      await scroll();
    }
  }
  async function scroll() {
    await tick();
    input?.scrollIntoView({ block: "nearest" });
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    const raw = command.trim();
    if (!raw || pending) return;
    history.push(raw);
    cursor = history.length;
    command = "";
    if (raw === "clear") {
      lines = [];
      return;
    }
    lines.push({ cwd, input: raw });
    const line = lines.at(-1)!;
    const [name, ...args] = raw.split(/\s+/);
    const arg = args.join(" ");
    switch (name) {
      case "cd":
      case "ls": {
        const target =
          arg === "-"
            ? previous
            : arg === ".."
              ? "~"
              : arg || (name === "ls" ? cwd : "~");
        const dir = DIRECTORIES.find((dir) => dir === target);
        if (!dir)
          line.text =
            "Unknown directory. Did you mean " +
            closest(target, DIRECTORIES) +
            "?";
        else if (name === "ls") line.listing = dir;
        else {
          previous = cwd;
          cwd = dir;
        }
        break;
      }
      case "pwd":
        line.text = "/home/abdlrhmn0x7e/" + (cwd === "~" ? "" : cwd);
        break;
      case "echo":
        line.text = removeSurroundingQuotes(arg);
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
        line.text =
          "Nice try nerd, but I'm not going to let you exit the terminal.";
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
        line.text =
          "Command not found. Did you mean " +
          closest(
            name,
            TERMINAL_COMMANDS.map((c) => c.command.split(" ")[0]),
          ) +
          "?";
    }
    void scroll();
  }
</script>

<section
  aria-label="Terminal"
  class="bg-background h-[524px] w-full space-y-2 overflow-y-auto overscroll-contain rounded-lg border pb-8"
>
  <div
    class="flex items-center justify-center border-b px-4 py-2 md:justify-between"
  >
    <div class="flex items-center gap-2">
      <Terminal width="16" height="16" />
      <h1 class="text-sm font-semibold">Terminal</h1>
    </div>
    <div class="hidden items-center gap-3 md:flex">
      <select
        aria-label="Change caret"
        bind:value={caret}
        class="bg-background min-w-48 rounded-md border px-3 py-2 text-sm"
      >
        <option value="" disabled>Change caret</option><option value="block">
          Block
        </option><option value="bar">Line</option><option value="underscore">
          Underline
        </option>
      </select>
      <button
        type="button"
        aria-label="Reset caret"
        disabled={!caret}
        onclick={() => (caret = "")}
        class="disabled:opacity-50"
      >
        <Reset width="18" height="18" />
      </button>
    </div>
  </div>
  <div class="text-muted-foreground text-center">
    <p class="text-sm">Welcome to Terminal v1.0</p>
    <p class="text-xs">Type 'help' for available commands</p>
  </div>
  <div role="log" class="space-y-2 px-4 [overflow-wrap:anywhere]">
    {#each lines as line, i (i)}
      <div>
        <p><span class="text-primary">{line.cwd} $</span> {line.input}</p>
        <div class="text-muted-foreground py-1">
          {#if line.listing === "~"}
            <span class="text-primary">projects &nbsp; blog</span>
          {:else if line.listing === "projects"}
            <ul>
              {#each PROJECTS as entry (entry.slug)}
                <li class="flex flex-wrap gap-x-4">
                  <a href={"/experience/" + entry.slug}>
                    {entry.kind === "case-study"
                      ? entry.role + " / "
                      : ""}{entry.title}
                  </a>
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
              {#each data.posts as post (post.slug)}<li>
                  <a href={"/blog/" + post.slug}>{post.title}</a>
                </li>{/each}
            </ul>
          {:else if line.display === "help"}
            <ul>
              {#each TERMINAL_COMMANDS as item (item.command)}<li>
                  <code class="text-primary">{item.command}</code>
                  {item.description}
                </li>{/each}
            </ul>
          {:else if line.display === "fastfetch"}
            <div
              class="flex flex-col items-center gap-2 overflow-auto text-sm md:flex-row"
            >
              <pre class="text-primary text-[4px]">{HOUSE_ASCII_ART}</pre>
              <pre>{NEOFETCH_INFO}</pre>
            </div>
          {:else if line.display === "image"}
            <img alt="It's OK" src="/images/its-ok.png" width="220" />
          {:else if line.text}
            <p class="whitespace-pre-wrap">{line.text}</p>
          {/if}
        </div>
      </div>
    {/each}
  </div>
  <form onsubmit={submit} class="flex items-center gap-2 px-4 pt-2">
    <label for="command" class="text-primary">{cwd} $</label>
    <input
      id="command"
      aria-label="Command"
      spellcheck="false"
      autocapitalize="off"
      autocomplete="off"
      maxlength="2000"
      readonly={!!pending}
      class="min-w-0 flex-1 font-semibold outline-none"
      style:caret-shape={caret || "bar"}
      bind:this={input}
      bind:value={command}
      onkeydown={keydown}
    />
  </form>
</section>

<style>
  h1 {
    font: 600 14px var(--font-mono);
  }
  a {
    color: var(--primary);
  }
  a:hover {
    text-decoration: underline;
  }
</style>
