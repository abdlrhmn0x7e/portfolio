---
title: "Claude tried to undo my Git changes by accident"
description: "I asked for an editor update. A single dot in a Git command swept my unfinished NixOS changes into the cleanup."
date: "2026-12-17"
workDate: "2026-12-03"
readingTime: 2
---

I wanted a newer version of Antigravity. Somehow, by the end of the conversation, the file I was most interested in was called `storage.nix`.

I install Antigravity through [my NixOS configuration](/blog/nixos). My flake pins a revision of nixpkgs, so updating the package meant moving that pin and trying a system build. The build failed on an old boot setting.

This is already quite a detour for an editor update.

Claude identified the obsolete setting, removed it and started a test build. Somewhere in the process it ran this in the root of my dotfiles repo.

```sh
git add -N .
```

## The dot was doing a lot of work

I had a bunch of untracked directories full of agent skills. I also had a new NixOS module, `modules/storage.nix`, that I'd already marked as intent-to-add.

If you've never used `-N`, it lets Git know you intend to add a file while leaving its contents unstaged. I can read its changes in a regular `git diff`. It's also useful in my flake repo when I need Nix to see a new module before I'm ready to commit it.

After that command, Git knew about all the skill files too.

Claude noticed and tried to undo the extra entries. The cleanup swept up `storage.nix` along with them. The file was still on disk, exactly as I'd written it. Its entry in the index was gone.

The agent caught that second mistake and put the entry back. That was the most interesting line in the whole update log.

## What did “undo” mean here?

Suppose all I give you is the state of the repo right after that first command. There are a hundred files marked as intent-to-add. Which one was mine?

You can't tell from that list. I couldn't either, if I'd forgotten about the storage change.

For this kind of task I want a small record of the starting state. These are the three views I'd ask for before touching the index.

```sh
git status --short
git diff --name-status
git diff --cached --name-status
```

In this particular case the simplest improvement is to leave the index alone. Claude was editing an existing boot module. Git already knew about it. If a new module really does need to be included, naming that one file beats trying to reconstruct the index afterwards.

I still like having an agent deal with Nix build errors. I've just grown a lot more interested in what it means when it says it cleaned up after itself.
