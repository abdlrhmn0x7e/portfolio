---
title: "Why I still use GNU Stow on NixOS"
description: "A tour of my Hyprland desktop, including the files I want Nix to manage and the ones I want to edit in place."
date: "2026-12-17"
workDate: "2026-09-25"
readingTime: 2
---

The fastest way to understand my NixOS setup is to look at two files sitting next to each other.

```text
~/.config/tmux/tmux.conf
~/.config/tmux/tmux.conf.local
```

The first is a copy of Oh My Tmux pinned in my flake. Home Manager puts it there. The second points straight into my dotfiles repo. I can open it in Neovim, pick a slightly different shade of red, reload tmux and decide I liked the old one better.

I do that often enough to want the second file.

[![My Hyprland desktop with Neovim editing the theme on the left and fastfetch in Ghostty on the right](/images/blogs/nixos-desktop.png)](/images/blogs/nixos-desktop.png)

## What happens when I sit down

Super + Return opens Ghostty. Super + Space opens Vicinae. Hyprland puts a new window in a column half the width of the screen, so opening a second terminal gives me the layout above. Super + R cycles the column through a third, a half, two thirds and the full width.

I used to run Arch with niri. You can probably tell which bit of that setup I missed.

My [Hyprland config](https://github.com/abdlrhmn0x7e/dotfiles/tree/trunk/.config/hypr) is Lua. GNU Stow links those files into `~/.config/hypr`. The same goes for my Neovim config, Waybar and the local tmux theme. If I edit a keybinding in its usual location, I can see the diff in Git.

## Where the rebuild earns its keep

I want Neovim to find a TypeScript language server, a Svelte language server, a formatter, a C compiler for parsers and a clipboard tool that works on Wayland. That's the sort of list I used to rediscover one error at a time. Now it's in [one Home Manager module](https://github.com/abdlrhmn0x7e/dotfiles/blob/trunk/home/programs/neovim.nix).

I learned where Home Manager ends while trying to run a Python interpreter downloaded by `uv`. The interpreter exited with code 127. I tried enabling `programs.nix-ld` under my user configuration and got a second error. The option didn't exist there. It belonged in the NixOS host configuration.

## Two agents get the same manual

Claude Code reads `CLAUDE.md`. Codex reads `AGENTS.md`. On my PC both come from [the same Markdown file](https://github.com/abdlrhmn0x7e/dotfiles/blob/trunk/home/programs/desktop-control.md).

One detail in there is embarrassingly specific. My monitor is 3840 × 2160, but Hyprland sees a 2304 × 1296 desktop after scaling. If an agent uses a position from a full-resolution screenshot to move the pointer, it can miss by an entire window. For web apps I ask it to use Playwright and find the button by name.

The setup has costs. One NixOS upgrade downloaded about 10 GB. On Arch, even after months of putting off updates, the largest download I remembered was about 3 GB. At least changing the red in tmux is still free.
