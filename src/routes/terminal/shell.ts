import { levenshtein } from "#lib/utils.ts";

export const home = "/home/abdlrhmn0x7e";
export const folders = ["projects", "blog"] as const;
export type Folder = (typeof folders)[number];
export type Directory = "~" | Folder;
export type Files = Record<Folder, readonly { slug: string }[]>;
export const cursors = ["block", "bar", "underline"] as const;

export const commands = [
  ["help", "Show this list"],
  ["ls [path]", "List projects or articles"],
  ["cd [path]", "Navigate to a directory"],
  ["pwd", "Show the current path"],
  ["cat <file>", "Read a summary"],
  ["open <file>", "Visit a project or article"],
  ["ai <question>", "Ask about Abdalrahman’s work"],
  ["fastfetch", "Show my setup"],
  ["history", "List previous commands"],
  ["clear", "Clear the screen"],
  ["cursor <shape>", "Use block, bar or underline"],
  ["echo <text>", "Print text"],
  ["date", "Show the local time"],
  ["flip", "Flip a coin"],
  ["rm -rf /", "Try your luck"],
  ["exit", "Return to the homepage"],
] as const;

const names = commands.map(([usage]) => usage.split(" ")[0]);

export function suggest(name: string) {
  const best = names.reduce((best, option) =>
    levenshtein(name, option) < levenshtein(name, best) ? option : best,
  );
  return levenshtein(name, best) <= 2 ? `Did you mean ${best}?` : "Try help.";
}

export function pathOf(directory: Directory) {
  return directory === "~" ? "~" : "~/" + directory;
}

// Only the two portfolio folders exist below the virtual home directory.
export function directory(path: string, cwd: Directory): Directory | undefined {
  const relative =
    path === home || path.startsWith(home + "/")
      ? "~" + path.slice(home.length)
      : path;
  let current = cwd;
  if (/^(~(\/|$)|\/)/.test(relative)) current = "~";
  for (const part of relative.replace(/^~(?=\/|$)/, "").split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") current = "~";
    else if (part === "blog" || part === "projects") current = part;
    else return;
  }
  return current;
}

export function splitPath(path: string, cwd: Directory) {
  const start = path.lastIndexOf("/") + 1;
  const prefix = path.slice(0, start);
  return { dir: directory(prefix, cwd), prefix, name: path.slice(start) };
}

export function complete(input: string, cwd: Directory, files: Files) {
  const [, leading, name, gap, arg] = input.match(/^(\s*)(\S*)(\s*)(.*)$/s)!;
  if (!name) return;
  let options: readonly string[];
  let base = leading;
  let partial = name;
  if (!gap) options = names;
  else {
    base += name + gap;
    partial = arg;
    if (name === "cursor") options = cursors;
    else if (["ls", "cd", "cat", "open"].includes(name)) {
      const path = splitPath(arg, cwd);
      if (!path.dir) return;
      base += path.prefix;
      partial = path.name;
      if (!path.prefix && partial === "~") options = ["~/"];
      else if (partial === "." || partial === "..") options = ["./", "../"];
      else if (path.dir === "~") options = folders.map((dir) => dir + "/");
      else if (name === "cat" || name === "open")
        options = files[path.dir].map((file) => file.slug);
      else options = ["../"];
    } else return;
  }
  const matches = options.filter((item) => item.startsWith(partial));
  if (!matches.length) return;
  let prefix = matches[0];
  while (!matches.every((item) => item.startsWith(prefix)))
    prefix = prefix.slice(0, -1);
  if (matches.length === 1 && !prefix.endsWith("/")) prefix += " ";
  return {
    base,
    value: base + prefix,
    alternatives: matches.length > 1 ? matches : [],
  };
}
