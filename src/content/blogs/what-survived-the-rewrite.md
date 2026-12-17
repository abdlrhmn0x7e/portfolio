---
title: "What I kept when I moved Gear Verse to SvelteKit"
description: "My favorite part of the stack is a TypeScript function that picks which pair of earphones you see first."
date: "2026-12-17"
workDate: "2026-12-07"
project: "gear-verse"
readingTime: 3
---

I had a Next.js portfolio when I moved my store to SvelteKit. Now both run on SvelteKit. If you ask me which stack I like, I'm going to end up talking about earphones.

[Gear Verse](https://gearverse-eg.com) started in Next.js. I moved the storefront and admin to SvelteKit and deployed them on Cloudflare Workers. I kept TypeScript, tRPC, Drizzle and PostgreSQL. The part of the app that reads and writes orders still lives in `src/server`.

Here's a small example of why I like that split.

## You clicked on 900 EGP

Imagine you're looking at a pair of earphones in the store. The product card says 900 EGP. You click through and the first thing you see is a price of 1,200 EGP.

Both prices are correct. The card found the cheapest variant. The product page picked the first one it got from the database.

These are the numbers in one of my [actual test cases](https://github.com/abdlrhmn0x7e/gear-verse/blob/92f6ce8854244a8e36b1432bbf9aa0733c3d1e8b/src/lib/products/stock-check.ts).

| Plug   |     Price | In stock |
| ------ | --------: | -------: |
| 3.5 mm | 1,200 EGP |        5 |
| Type-C |   900 EGP |        0 |

The obvious fix is to select the first variant in stock. Try it on that table. You're back at 1,200.

I chose to open on the 900 EGP option and show its availability. If several variants share the lowest price, an in-stock one wins. If there's still a tie, I use the order I set in the admin panel. I don't want a database query returning rows in a different order to change the photograph a customer sees.

## The same decision shows up in three places

The Svelte component needs to know which options to select. The structured data in the HTML needs to describe the offer. And the product feed I send to Google Merchant Center needs to agree with both.

For the last two I need the price and availability together. It's surprisingly easy to invent an offer by taking the price from the Type-C version and the stock from the 3.5 mm version. I'd be advertising five units at 900 EGP. I have zero.

All three go through [the same variant selection code](https://github.com/abdlrhmn0x7e/gear-verse/blob/92f6ce8854244a8e36b1432bbf9aa0733c3d1e8b/src/lib/products/stock.ts). I can check that decision from a terminal.

```sh
bun src/lib/products/stock-check.ts
```

No browser, no database, no Cloudflare account. Just a few rows and an assertion about which one wins.

## What I want from a framework

I like writing a server load function that calls my application code directly. When the browser needs to make a change, I like having the existing tRPC router and its input validation right there. Drizzle lets me follow the query down to the Postgres tables when the result looks wrong.

The framework still has plenty of chances to break things. When I ported the store, I wanted to catch changes to the Arabic and English pages that I couldn't see in a screenshot. I use a [comparison script](https://github.com/abdlrhmn0x7e/gear-verse/blob/92f6ce8854244a8e36b1432bbf9aa0733c3d1e8b/scripts/seo-parity.ts) to check the local build against the live store, including canonical links, language alternatives and parsed JSON-LD.

That's roughly where I draw the line. SvelteKit gets to decide how the page reaches you. Which earphones I just offered to sell you for 900 EGP is my problem.
