import { GITHUB_PERSONAL_ACCESS_TOKEN } from "$app/env/private";
import { posts } from "#lib/server/posts.ts";
import snapshot from "../content/activity.json";
import type { PageServerLoad } from "./$types";

type Day = { date: string; contributionCount: number };
type Calendar = { weeks: { contributionDays: Day[] }[] };
const query = `query PortfolioActivity {
 user(login: "abdlrhmn0x7e") {
   contributionsCollection { contributionCalendar { weeks { contributionDays { date contributionCount } } } }
 }
}`;

async function loadCalendar(): Promise<Day[]> {
  if (GITHUB_PERSONAL_ACCESS_TOKEN) {
    try {
      const response = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + GITHUB_PERSONAL_ACCESS_TOKEN,
          "Content-Type": "application/json",
          "User-Agent": "abdlrhmn-portfolio",
        },
        body: JSON.stringify({ query }),
        signal: AbortSignal.timeout(3000),
      });
      if (response.ok) {
        const { data } = await response.json();
        const calendar: Calendar | undefined =
          data?.user?.contributionsCollection.contributionCalendar;
        const days = calendar?.weeks.flatMap((week) => week.contributionDays);
        if (days?.length) return days.slice(-365);
      }
    } catch {
      console.warn("GitHub activity unavailable. Using the saved calendar.");
    }
  }
  const start = Date.parse(snapshot.from);
  return snapshot.counts.map((contributionCount, i) => ({
    date: new Date(start + i * 86400000).toISOString().slice(0, 10),
    contributionCount,
  }));
}

export const load: PageServerLoad = async ({ setHeaders }) => {
  const days = await loadCalendar();
  setHeaders({
    "cache-control":
      "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
  });
  return {
    posts,
    days,
    current: Date.now() - Date.parse(days.at(-1)!.date) < 2 * 86400000,
  };
};
