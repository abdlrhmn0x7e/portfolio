<script lang="ts">
  import ArrowUpRight from "~icons/lucide/arrow-up-right";
  import { github } from "#lib/work.ts";
  import { formatDate } from "#lib/date.ts";
  let {
    days,
    current,
  }: { days: { date: string; contributionCount: number }[]; current: boolean } =
    $props();
  const total = $derived(
    days.reduce((sum, day) => sum + day.contributionCount, 0),
  );
  const month = new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "UTC",
  });
  function heatLevel(count: number) {
    if (count === 0) return 0;
    if (count < 4) return 1;
    if (count < 12) return 2;
    if (count < 35) return 3;
    return 4;
  }
</script>

<section class="activity" aria-label="GitHub activity">
  <a href={github} class="activity-link">
    <span>
      <strong>{total.toLocaleString("en-US")}</strong> contributions {current
        ? "in the last year"
        : "in the year to " + formatDate(days.at(-1)!.date)}
    </span>
    <ArrowUpRight width="16" height="16" />
  </a>
  <div class="calendar" aria-hidden="true">
    {#each days as { date, contributionCount: count }, i (date)}
      {@const day = new Date(date)}
      <div
        class="cell"
        data-level={heatLevel(count)}
        style:grid-row-start={i === 0 ? day.getUTCDay() + 1 : undefined}
        data-activity={count +
          (count === 1 ? " contribution on " : " contributions on ") +
          formatDate(date)}
      >
        {#if day.getUTCDay() === 0 && day.getUTCDate() <= 7 && i < days.length - 10}<span>
            {month.format(day)}
          </span>{/if}
      </div>
    {/each}
  </div>
</section>
