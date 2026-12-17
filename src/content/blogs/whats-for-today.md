---
title: "My end-of-day report forgot my MacBook"
description: "Six missing threads, a 4 a.m. cutoff and the difference between a calendar invite and a meeting I attended."
date: "2026-12-17"
workDate: "2026-12-16"
readingTime: 2
---

One of my most reused prompts is four words long.

> whats for today

It means I've reached the end of my workday and would like to remember what I did. I have a skill in T3 Code that looks through Git, Linear and my conversations with coding agents, then drafts a short update for Slack.

I kept having to ask it things like “what about this project?” Sometimes I could remember exactly what was missing. That's a pretty annoying requirement for a tool I use because I can't remember everything.

## Where did you look?

I asked whether the skill was reading threads from every machine connected to T3.

It was reading the machine I ran it on. [My MacBook Air](/blog/two-machines) was online, and six conversations there had been active during the previous reporting window. The draft gave me no reason to suspect a whole computer was missing.

One thing the Mac added on a rerun was an investigation. That explains why checking more Git branches wouldn't have fixed it. You can spend an hour figuring out why a deployment failed and finish with zero commits.

I changed the skill in my dotfiles to discover connected machines each time. It reads through the pages of results on each reachable machine, including scratch conversations that don't belong to a repo. I keep the machine and thread ID together while collecting them. If one machine is offline, the skill has to say so.

Then I have the opposite problem. I can start a task on the Mac, have an agent work on it on Linux, open a PR and close a Linear ticket. That's four places to find one piece of work. I want one sentence about what changed.

## My day ends at 4 a.m.

At 1 a.m. in Alexandria, “today” means the day I started working yesterday. If you give the model a perfectly accurate list of commits since midnight, it'll confidently write a report about the last hour.

The skill subtracts four hours from the local time to pick the date, then starts the window at 4 a.m. on that date. I can still ask for a particular calendar day.

I recently asked it to include meetings too. It found two invitations and asked which ones I'd attended. I picked one.

That's a follow-up question I'm very happy to answer. It's a lot easier to pick one meeting out of two than to remember six conversations that never made it into the draft.
