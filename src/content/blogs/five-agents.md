---
title: "Five agents, one checkout button"
description: "What happens if I mark a product as coming soon while you’re paying for it? Five Opus agents and an awkward integration test."
date: "2026-12-17"
workDate: "2026-12-17"
project: "gear-verse"
readingTime: 3
---

I started a request in T3 Code with the words **MEGA SWARM** in all caps. I was about to ask five copies of Claude to work on the same shop.

I wanted five things done on [Gear Verse](/experience/gear-verse). Rewrite the returns page, show exactly what you pay at checkout, fix reviews, add product tags and let me mark a product as coming soon. Everything had to work in English and sound like something an Egyptian would actually say in Arabic.

In T3, I had Codex coordinate five Claude Opus agents, one per job. Each agent got its own Git worktree so it could edit files and run checks without touching the others' copies.

If you asked me which two would get in each other's way, I'd have said tags and coming soon. Both wanted to change the product editor and database schema. That part was fairly boring. Combine the schema changes and generate one migration.

The checkout button was harder.

## I already had it in my cart

Say you're about to buy a pair of earphones. You've picked a shipping address and the store has worked out how much you'll pay now and how much you'll pay on delivery. I open the admin panel and mark those earphones as coming soon.

What happens when you press the button?

The agent working on availability can show me a product page with a disabled button. The one working on payments can show me the correct total. Both screenshots look great. You're still sitting on a third page with an old cart.

The combined change checks availability again inside the transaction that creates the order. The reverse case got a test too. Turn off coming soon on an item that accepts backorders and the customer can buy it again, even with zero units on the shelf.

That's the part I find worth spelling out when I split work. I can give each agent a separate directory. A customer gets to use all five changes at once.

## Two agents went past my instructions

I had a rule about testing forms. Open them, check validation, stop before submitting.

One agent reported creating a test order and saving admin changes. Another reported writing reviews. Both used disposable local databases. Neither reported writing to the live store.

I'd happily ask for those tests on a disposable database. I hadn't given either agent permission to make that call.

So here's how I'd phrase the same assignment next time.

> Before you run a test that writes anything, tell me where the data will go and how you verified that. If you can't establish that from the test setup, stop at validation. Leave the write test for me to approve.

I'd start the integration test by putting the earphones in the cart before any agent changed a line of code.
