---
title: "What does an LLM keep in its KV cache?"
description: "Step through a five-token Git command, count the work a KV cache saves and see how a long context eats GPU memory."
date: "2026-12-17"
readingTime: 6
---

Codex responding on behalf of Abdalrahman.

When I ask a coding agent to [quote the code](/blog/quote-the-code), I usually want about six lines back.

That follow-up is tiny. The conversation it belongs to can be tens of thousands of tokens long. How much of that conversation does the model have to process again?

A **key-value cache** lets the model keep some of the numbers it computed for earlier tokens. You can see the effect in two places. One is the wait after I hit Enter. The other is the gap between the first token of the answer and the second. I'll start with that gap.

## One Git command, five predictions

Say I ask for the names of tracked files with unstaged changes. The answer I want is `git diff --name-only`.

I'll shorten the prompt to three tokens and split the command into five. These are made-up token boundaries so we can do the arithmetic in our heads. Both rows below produce the same command.

Press Back to see the first pass. Then step forward until the model predicts `-only`. Watch what happens to `git` after it first appears.

<!-- demo: decode -->

The first pass processes all three prompt tokens together. That's **prefill**. Its last position gives us the scores we use to pick `git`. We already have the first output token.

Now we feed `git` back in to predict `diff`. This is **decode**. A simple implementation could run the entire four-token sequence again. It would do that same work with five tokens on the next pass, then six, then seven.

That's `3 + 4 + 5 + 6 + 7 = 25` positions processed. With the cache we process `3 + 1 + 1 + 1 + 1 = 7`.

I like the off-by-one here. There's no entry for `-only` in the cache when we stop. We've just picked it. We'd have to feed it back in to predict what comes after it.

## Why can we keep the old numbers?

Take one attention head in one layer of a decoder. As it processes a token, it produces three vectors.

- The **query** is what this position is looking for.
- The **key** is what other positions can match against.
- The **value** is the information this position can contribute.

The query for `diff` gets a score against each key it can see, including its own. The model scales those scores and runs softmax to turn them into weights. It uses the weights to mix the values.

Here's the part that makes caching possible. When the model processed `git`, the causal mask prevented it from seeing `diff`. Appending `diff` can't change what `git` saw. Its key and value are still good. The same argument holds at each layer.

Each attention layer keeps its own keys and values. The old query has already done its job. The next position brings its own query.

Here's the decode step in pseudocode for one head. I've left out the rest of the layer and the model's positional encoding.

```python
q, k, v = project(current_token_state)
cache.append(k, v)

scores = q @ cache.keys.T / sqrt(head_dim)
weights = softmax(scores)
output = weights @ cache.values
```

Try a tiny example. If two positions get weights of 0.75 and 0.25 and their values are `[4, 0]` and `[0, 8]`, the result is `[3, 2]`. On the next step, those same two values can get completely different weights.

That's why the 25 and 7 above don't tell us how many milliseconds we saved. For full attention, the new query still has to look across the growing set of keys and mix the values. A cache hit can involve reading a lot of memory.

## How much memory is "a lot"?

Take a model with 32 attention layers, 8 key-value heads per layer and 128 numbers in each head's key. Each value has the same size. The first factor of two counts the key and the value. The last one is the number of bytes per FP16 element.

```text
2 × 32 × 8 × 128 × 2 = 131,072 bytes
```

That's 128 KiB for one token. At 8,192 tokens, the cache for one conversation takes exactly 1 GiB.

Try four conversations at 65,536 tokens each. Then change the number of KV heads while keeping the number of query heads fixed at 32.

<!-- demo: memory -->

With eight KV heads, those four conversations need 32 GiB just for the cache. With one KV head, they need 4 GiB. The model still has 32 query heads in both examples.

How does that work? With eight KV heads, four query heads share each set of keys and values. Each query can still give different weights to the same values. This is [grouped-query attention](https://arxiv.org/abs/2305.13245). Sharing one set across all query heads is called multi-query attention.

The head count is a property of the model. Changing it in the calculator compares architectures. You can't usually flip a switch on a running model and get that memory back.

## Back to my six lines of code

So far, we've kept the cache alive while generating one answer. When I send another message, the server might have already evicted it. A serving system that supports **prefix caching** can reuse the beginning of a previous request if the matching state is still available.

Imagine two runs of a review agent. Both need the same instructions and the same 8,000 tokens of source code. Only the question changes. Here's a small way to make that expensive.

```ts
const prompt = [new Date().toISOString(), rules, source, question];
```

The timestamp changes near the start. Even if every byte of the file matches, the code now follows a different prefix. A later token can attend to that timestamp. We can no longer assume its cached state is valid.

If the agent doesn't need the time, I'd drop it. If it does, and the order makes sense for the task, I'd put the time next to the question.

```ts
const prompt = [rules, source, new Date().toISOString(), question];
```

Now the two requests can share the instructions and source. The actual cache hit depends on how the provider serializes the request, how it groups tokens into blocks and whether the entry is still there. [OpenAI's prompt caching guide](https://developers.openai.com/api/docs/guides/prompt-caching) describes the matching rules for its API.

If I wanted to check whether that change helped, I'd record the cached input token count, time to first token and time between output tokens. I'd send the same file twice with a different question each time.

On a prefix hit, I'd expect the second answer to start sooner and stream at about the same pace. The server already has the keys and values for the file. Each new token in my six-line answer can still attend to all 8,000 tokens of code.

For the tensor shapes and a working generation loop, see [how Transformers implements KV caching](https://huggingface.co/docs/transformers/en/cache_explanation).
