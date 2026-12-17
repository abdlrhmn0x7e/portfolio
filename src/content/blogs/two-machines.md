---
title: "My MacBook, my NixOS PC and 52 slow Git checkouts"
description: "I could read Git files at 400 MiB/s. Why did T3 keep warning me about disk I/O?"
date: "2026-12-17"
workDate: "2026-12-11"
readingTime: 2
---

I asked an agent to get a few other agents to read some code. Almost immediately T3 Code warned me that my NixOS PC was spending too much time waiting on disk I/O.

They hadn't even started changing files yet.

## Which machine am I talking to?

I use a MacBook Air and a [desktop running NixOS](/blog/nixos). Both have their own projects and T3 conversations. I can sit at the Mac, open the Linux environment over Tailscale and work in a checkout that stays on the PC. I can also open the dev server from the Mac.

I run T3 as a user service on Linux. I enabled lingering so the service starts at boot, even if I haven't logged into Hyprland. This distinction matters when I ask an agent to look at a page. It can start a browser for a test without anybody sitting at the desk. Looking at my actual desktop requires a desktop session.

I’ve even used the Mac to investigate a slowdown on the PC. The agent on the Mac asked one on Linux to check which processes were waiting on disk. That first investigation turned up a cleanup service working through old temporary files at boot. This time the machine was already up and running.

The PC is where I keep a lot of worktrees. I'd moved both my projects and T3's data onto a separate SSD and mounted them back at their original paths. All my old commands still worked.

Which is why I hadn't given the move much thought.

## A fast disk with a slow first read

I had the agent run the checks on the Linux machine. Reading existing Git files with the file cache bypassed gave roughly 385 to 410 MiB/s. My problem was how long it took to get started after the drive had been idle.

Some small reads took 27 to 35 milliseconds. During a short test with SATA link power saving off, those spikes disappeared. Turn it back on and they returned.

I kept the change for that drive. There's a small NixOS service for it now. It looks up the drive by its stable ID because the device name can change between boots.

## Git remembered the old disk

There was a second problem. Git keeps file metadata in its index so it can cheaply decide what needs another look. In 52 checkouts, that information still described files on the previous disk.

I had the agent refresh the indexes one checkout at a time and compare staged changes and working tree status before and after each one. On the follow-up run, the median `git status` took 4 ms.

That number is for one command on my machine. I still wouldn’t rule out an I/O warning if I asked enough agents to read enough repos at once.

The bit I keep thinking about is how well the move appeared to have worked. Same paths, same files, same branches. Git was the one thing on the machine that remembered I'd moved.
