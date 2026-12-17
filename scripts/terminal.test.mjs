import assert from "node:assert/strict";
import test from "node:test";
import {
  complete,
  directory,
  home,
  splitPath,
  suggest,
} from "../src/routes/terminal/shell.ts";

const files = {
  projects: [{ slug: "gear-verse" }],
  blog: [{ slug: "two-machines" }, { slug: "two-tabs" }],
};

test("relative and absolute paths resolve inside the portfolio", () => {
  assert.equal(directory(".", "projects"), "projects");
  assert.equal(directory("../blog/", "projects"), "blog");
  assert.equal(directory("~/projects", "blog"), "projects");
  assert.equal(directory(home + "/blog", "~"), "blog");
  assert.equal(directory("../../..", "blog"), "~");
  assert.equal(directory("unknown/../blog", "~"), undefined);
  assert.equal(directory("/etc", "~"), undefined);
});

test("completion preserves paths, spacing and the current directory", () => {
  assert.equal(complete("hel", "~", files).value, "help ");
  assert.equal(complete("  cd   pr", "~", files).value, "  cd   projects/");
  assert.equal(complete("ls ../bl", "projects", files).value, "ls ../blog/");
  assert.equal(complete("cat ge", "projects", files).value, "cat gear-verse ");
  const result = complete("open ~/projects/ge", "blog", files);
  const path = result.value.trim().slice("open ".length);
  assert.deepEqual(splitPath(path, "blog"), {
    dir: "projects",
    prefix: "~/projects/",
    name: "gear-verse",
  });
});

test("ambiguous completions share a prefix and keep all candidates", () => {
  const result = complete("open blog/t", "~", files);
  assert.equal(result.value, "open blog/two-");
  assert.deepEqual(result.alternatives, ["two-machines", "two-tabs"]);
  assert.equal(result.base + result.alternatives[0], "open blog/two-machines");
});

test("completion leaves blank lines, free text and unknown paths alone", () => {
  for (const line of [
    "",
    "echo hi",
    "ai prompt",
    "open missing/file",
    "cd nowhere",
  ]) {
    assert.equal(complete(line, "~", files), undefined);
  }
  assert.equal(suggest("hlep"), "Did you mean help?");
});
