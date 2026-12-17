<script lang="ts">
  import ArrowUpRight from "~icons/lucide/arrow-up-right";
  import { PROJECTS, positions } from "#lib/work.ts";
  const projects = PROJECTS.filter((entry) => entry.kind === "project");
</script>

<section id="work" class="index-section">
  <h2>Experience</h2>
  <ol class="timeline">
    {#each positions as job, i (job.start)}
      {@const year = job.start.slice(0, 4)}
      <li>
        <span class="timeline-year" aria-hidden="true">
          {positions[i - 1]?.start.slice(0, 4) === year ? "" : year}
        </span>
        <div class="position">
          <div class="position-meta">
            <h3>{job.role}</h3>
            <time datetime={job.start}>{job.years}</time>
          </div>
          {#if job.overview}<p>{job.overview}</p>{/if}
          {#each job.companies as entry (entry.slug)}
            <a class="job" href={"/experience/" + entry.slug}>
              <span>
                <strong>{entry.title}</strong>
                <span class="summary">{entry.summary}</span>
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
