---
title: "Can you quote the code?"
description: "What I ask when an AI review sounds convincing and I still have no idea what I’m being asked to delete."
date: "2026-12-17"
workDate: "2026-09-14"
readingTime: 3
---

A few messages into a code review, I found myself asking the agent to explain the same point for the third time.

It thought we could get rid of a background job. I was trying to figure out whether it wanted me to delete the part that actually did the work.

Here's roughly how my side of that conversation went.

> What does the job do?
>
> Which part is unnecessary here?
>
> I still don't get it. Can you quote the code?

That last question finally got me two pieces of code side by side.

One showed the job making a few reads and picking the right records. The other showed where the application needed those results. I could follow the data from one to the other. The matching logic had to stay. Moving it into a separate job was the decision we were arguing about.

Here's a stripped-down example using a store. Imagine we're deciding which warehouse should fulfill an order.

```ts
// A worker picks a warehouse when the order arrives.
const warehouse = await matchWarehouse(order);
await saveWarehouse(order.id, warehouse.id);

// The shipping screen reads the saved decision later.
const warehouseId = await readWarehouse(order.id);
```

I could delete the job and call `matchWarehouse` when someone opens the shipping screen. Fewer moving parts. But say the nearest warehouse ran out of stock between the customer placing the order and someone opening that screen. Did we want the original decision or a fresh one?

I can debate that with a teammate. I have no idea how to debate “too many layers.”

## Why I have two models in the same review

I use T3 Code with Codex and Claude Code. In my [p3 configuration](https://github.com/abdlrhmn0x7e/dotfiles/blob/trunk/.agents/p3-models.md), I give Codex the job of tracing unfamiliar code and Claude Opus the job of explaining what the investigation found. For a small question a single agent can do both.

The split is useful when I want to know how something works across several packages. I can have one agent follow the write and another follow the read. I get one explanation back.

There's an obvious downside. Opus is summarizing what Codex chose to bring back. By the time I see “this layer is redundant,” the one condition that makes the layer useful might have disappeared from the explanation.

So when I disagree, I ask for a much smaller answer.

```text
Show me the caller and the code you want to remove.
Pick one request and walk it through both versions.
What changes if the dependency times out?
Don't edit anything yet.
```

## I want to be able to disagree

Two commands I like to use together are `$deslop` and `$how`. The first asks for a cleanup. The second makes the agent walk me through what the branch actually does.

If the agent removes a wrapper and shows me that its only job was forwarding the same three arguments, great. If the wrapper also turned a timeout into a retry, I want to decide whether losing that retry is okay.

I can make that call looking at six lines of code. I have a much harder time making it from six paragraphs about simplicity.
