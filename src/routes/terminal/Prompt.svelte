<script lang="ts">
  import { tick } from "svelte";
  import { complete, pathOf, type Directory, type Files } from "./shell.ts";

  let {
    cwd,
    files,
    caret,
    pending,
    run,
    interrupt,
    clear,
    follow,
  }: {
    cwd: Directory;
    files: Files;
    caret: string;
    pending: boolean;
    run: (command: string, history: string[]) => void;
    interrupt: (command: string) => void;
    clear: () => void;
    follow: () => void;
  } = $props();

  let input: HTMLTextAreaElement;
  let command = $state("");
  let suggestions = $state<string[]>([]);
  let base = "";
  let selected = $state(-1);
  const history: string[] = [];
  let index = 0;
  let draft = "";
  let killed = "";

  export function focus() {
    input.focus({ preventScroll: true });
  }

  function edit(value: string, position = value.length, cycling = false) {
    command = value;
    if (!cycling) suggestions = [];
    tick().then(() => input?.setSelectionRange(position, position));
    follow();
  }

  function recall(delta: number) {
    if (index === history.length) draft = command;
    index = Math.max(0, Math.min(history.length, index + delta));
    edit(history[index] ?? draft);
  }

  function reset() {
    index = history.length;
    draft = "";
    edit("");
    focus();
  }

  export function submit(value = command) {
    if (pending) return;
    const raw = value.trim();
    if (raw && history.at(-1) !== raw) history.push(raw);
    reset();
    run(raw, history);
  }

  function cancel() {
    interrupt(command);
    reset();
  }

  function autocomplete() {
    const end = input.selectionEnd;
    if (suggestions.length && end === command.length) {
      selected = (selected + 1) % suggestions.length;
      const choice = base + suggestions[selected];
      edit(choice, choice.length, true);
      return true;
    }
    const result = complete(command.slice(0, end), cwd, files);
    if (!result) return false;
    const rest = command.slice(end);
    const value = rest.startsWith(" ") ? result.value.trimEnd() : result.value;
    edit(value + rest, value.length);
    if (!rest) {
      base = result.base;
      selected = -1;
      suggestions = result.alternatives;
    }
    return true;
  }

  function keydown(event: KeyboardEvent) {
    if (event.isComposing || event.metaKey || event.shiftKey) return;
    const key = event.ctrlKey ? "Ctrl+" + event.key.toLowerCase() : event.key;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    if (event.altKey && key !== "Backspace") return;
    if (key === "Ctrl+c") {
      if (start !== end || window.getSelection()?.toString()) return;
      cancel();
    } else if (pending) return;
    else if (key === "Enter") submit();
    else if (key === "Ctrl+l") {
      clear();
      suggestions = [];
    } else if (key === "Tab") {
      if (!autocomplete()) return;
    } else if (key === "Escape") suggestions = [];
    else if (key === "ArrowUp" || key === "Ctrl+p") recall(-1);
    else if (key === "ArrowDown" || key === "Ctrl+n") recall(1);
    else if (key === "Ctrl+a") input.setSelectionRange(0, 0);
    else if (key === "Ctrl+e")
      input.setSelectionRange(command.length, command.length);
    else if (key === "Ctrl+d" && !command) submit("exit");
    else if (key === "Ctrl+y") {
      if (!killed) return;
      edit(
        command.slice(0, start) + killed + command.slice(end),
        start + killed.length,
      );
    } else if (
      ["Ctrl+u", "Ctrl+k", "Ctrl+w"].includes(key) ||
      (event.altKey && key === "Backspace")
    ) {
      const from =
        key === "Ctrl+u"
          ? 0
          : key === "Ctrl+k"
            ? start
            : command.slice(0, start).replace(/\S+\s*$/, "").length;
      const to = key === "Ctrl+k" ? command.length : end;
      killed = command.slice(from, to);
      edit(command.slice(0, from) + command.slice(to), from);
    } else return;
    event.preventDefault();
  }
</script>

<div class="prompt" class:pending>
  {#if pending}
    <button onclick={cancel} type="button">^C interrupt</button>
  {:else}
    <label for="command">{pathOf(cwd)} <span>❯</span></label>
  {/if}
  <div class="editor" data-value={command}>
    <textarea
      id="command"
      aria-label="Command"
      autocapitalize="off"
      autocorrect="off"
      autocomplete="off"
      spellcheck="false"
      enterkeyhint="go"
      rows="1"
      maxlength="2000"
      readonly={pending}
      style:caret-shape={caret}
      bind:this={input}
      bind:value={command}
      onkeydown={keydown}
      onbeforeinput={(event) => {
        if (event.inputType === "insertLineBreak" && !event.isComposing) {
          event.preventDefault();
          submit();
        }
      }}
      oninput={() => {
        suggestions = [];
        follow();
      }}></textarea>
  </div>
</div>
{#if suggestions.length}
  <div class="suggestions" role="status">
    {#each suggestions as item (item)}
      <span class:active={item === suggestions[selected]}>{item}</span>
    {/each}
  </div>
{/if}
{#if !pending}
  <div class="keys" aria-label="Terminal shortcuts">
    <button
      aria-label="Complete"
      onclick={() => {
        focus();
        autocomplete();
      }}
    >
      Tab
    </button>
    <button
      aria-label="Previous command"
      onclick={() => {
        focus();
        recall(-1);
      }}
    >
      ↑
    </button>
    <button
      aria-label="Next command"
      onclick={() => {
        focus();
        recall(1);
      }}
    >
      ↓
    </button>
    <button aria-label="Cancel command" onclick={cancel}>^C</button>
    <button
      aria-label="Clear screen"
      onclick={() => {
        focus();
        clear();
      }}
    >
      ^L
    </button>
  </div>
{/if}

<style>
  .prompt,
  .suggestions {
    display: flex;
    gap: 1ch;
  }
  .active {
    color: var(--background);
    background: var(--primary);
  }
  label {
    color: var(--primary);
    font-weight: 600;
  }
  label span {
    color: var(--prompt);
  }
  .editor {
    display: grid;
    flex: 1;
    min-width: 0;
  }
  .editor::after,
  textarea {
    grid-area: 1 / 1;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font: inherit;
    min-width: 0;
    width: 100%;
    padding: 0;
    border: none;
  }
  .editor::after {
    content: attr(data-value) " ";
    visibility: hidden;
  }
  textarea {
    outline: none;
    color: var(--ink);
    resize: none;
    overflow: hidden;
    caret-color: var(--primary);
  }
  .pending .editor {
    position: absolute;
    width: 1px;
    opacity: 0;
  }
  .suggestions {
    color: var(--muted-foreground);
    flex-wrap: wrap;
    column-gap: 2ch;
  }
  .keys {
    display: none;
  }
  button {
    color: var(--primary);
    cursor: pointer;
  }
  @media (any-pointer: coarse) {
    .keys {
      display: flex;
      margin-top: 0.5em;
      border-top: 1px dashed var(--border);
    }
    .keys button {
      flex: 1;
      height: 44px;
    }
    .editor {
      font-size: 16px;
    }
  }
</style>
