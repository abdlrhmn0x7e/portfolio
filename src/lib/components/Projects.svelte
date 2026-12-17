<script lang="ts">
  import ArrowUpRight from "~icons/lucide/arrow-up-right";
  import { PROJECTS } from "#lib/work.ts";
  const experience = PROJECTS.filter((entry) => entry.kind !== "project");
  const projects = PROJECTS.filter((entry) => entry.kind === "project");
  const years = [...new Set(experience.map((item) => item.years.slice(0, 4)))]
    .sort()
    .reverse();
</script>

<section id="work" class="index-section">
  <h2>Experience</h2>
  <ol class="timeline">
    {#each years as year (year)}
      <li>
        <time datetime={year}>{year}</time>
        <div>
          {#each experience.filter( (entry) => entry.years.startsWith(year) ) as entry (entry.slug)}
            <a class="job" href={"/experience/" + entry.slug}>
              <span>
                <strong>{entry.title}</strong>
                {#if entry.kind === "employment"}<span class="job-role">
                    {entry.role}
                  </span>{/if}
                <span class="summary">
                  {entry.summary}
                </span>
              </span>
              <ArrowUpRight width="16" height="16" />
            </a>
          {/each}
        </div>
      </li>
    {/each}
  </ol>
</section>
<section id="projects" class="index-section">
  <h2>{projects.length === 1 ? "Featured project" : "Side projects"}</h2>
  {#each projects as entry (entry.slug)}
    <a class="post" href={"/experience/" + entry.slug}>
      <span>
        <strong>{entry.title}</strong><span class="summary">
          {entry.summary}
        </span>
      </span>
      <span class="year">{entry.years}</span><ArrowUpRight
        width="16"
        height="16"
      />
    </a>
  {/each}
</section>

<style>
  .job-role {
    font-size: 13px;
    display: inline-block;
    color: var(--primary);
    margin-inline-start: 0.7em;
  }
  @media (max-width: 560px) {
    .job-role {
      display: block;
      margin-inline-start: 0;
    }
  }
</style>
