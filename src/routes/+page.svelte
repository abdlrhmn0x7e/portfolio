<script lang="ts">
  import IconBrandGithub from "~icons/tabler/brand-github";
  import IconBrandLinkedin from "~icons/tabler/brand-linkedin";
  import IconBrandX from "~icons/tabler/brand-x";
  import IconFileText from "~icons/tabler/file-text";
  import { github, firstImpact, synergex, gearVerse } from "#lib/work.ts";
  import { author } from "#lib/site.ts";
  import StructuredData from "#lib/components/StructuredData.svelte";
  import Writing from "#lib/components/Writing.svelte";
  import Projects from "#lib/components/Projects.svelte";
  import Goku from "#lib/components/Goku.svelte";
  import GithubContributions from "#lib/components/GithubContributions.svelte";
  import type { PageProps } from "./$types";
  let { data }: PageProps = $props();
  let original = $state(false);
  const linkedin = "https://www.linkedin.com/in/abdalrahmanf2";
  const twitter = "https://x.com/abdlrhmn0x7e";
  const sections = [
    { id: "top", glyph: "四", label: "Introduction" },
    { id: "work", glyph: "星", label: "Experience" },
    { id: "writing", glyph: "球", label: "Writing" },
  ];
</script>

<svelte:head>
  <link rel="preload" as="image" href="/images/profile-print.png" />
</svelte:head>
<StructuredData
  data={{
    "@graph": [
      {
        "@type": "WebSite",
        name: author.name,
        alternateName: "abdlrhmn0x7e",
        url: author.url,
      },
      {
        "@type": "ProfilePage",
        url: author.url,
        mainEntity: {
          ...author,
          alternateName: "abdlrhmn0x7e",
          sameAs: [github, linkedin, twitter],
          worksFor: [
            {
              "@type": "Organization",
              name: "FirstImpact Med",
              url: firstImpact,
            },
            { "@type": "Organization", name: "Synergex Med", url: synergex },
          ],
        },
      },
    ],
  }}
/>
<nav class="section-nav" aria-label="On this page">
  {#each sections as { id, glyph, label } (id)}
    <a href={"#" + id} aria-label={label} data-label={label}>
      <span lang="ja" data-glyph={glyph} aria-hidden="true">{glyph}</span>
    </a>
  {/each}
</nav>
<Goku />
<section aria-labelledby="name" class="bio">
  <h1 id="name">Abdalrahman Mahmoud</h1>
  <p class="byline">
    {author.jobTitle} in Alexandria, Egypt
    <span class="flag" aria-hidden="true"></span>
  </p>
  <button
    type="button"
    class="landscape"
    aria-label="Show original banner colors"
    aria-pressed={original}
    onclick={() => (original = !original)}
  >
    <img
      src="/images/profile-print.png"
      width="640"
      height="180"
      fetchpriority="high"
      alt="Goku flying over the mountains under a purple sky."
    />
    <img
      src="/images/work-print.png"
      class="work-print"
      alt=""
      width="640"
      height="180"
    />
    {#if original}<img
        class="original"
        src="/images/profile-banner.jpg"
        alt=""
        width="1200"
        height="337"
      />{/if}
  </button>
  <div class="notes">
    <p>
      I’m the Software Engineering Lead at
      <a href={firstImpact}>FirstImpact Med</a> and
      <a href={synergex}>Synergex Med</a>. I build chat and voice agents for
      patient intake and tools that help clinicians review test results.
    </p>
    <p>
      I also built <a href={gearVerse}>Gear Verse</a>, a store for gaming gear
      in Egypt, and <a href={github + "/better-cut"}>Better Cut</a>, a video
      editor that runs in your browser.
    </p>
    <p>
      I make <a href="https://instagram.com/abdlrhmn0x7e">anime edits</a>
      and tinker with my <a href={github + "/dotfiles"}>NixOS setup</a>
      for fun.
    </p>
  </div>
  <div class="outlinks socials">
    <a href={github}>
      <IconBrandGithub />
      github
    </a>
    <a href={linkedin}>
      <IconBrandLinkedin />
      linkedin
    </a>
    <a href={twitter}>
      <IconBrandX />
      twitter
    </a>
    <a href="/assets/abdalrahman-mahmoud-resume.pdf">
      <IconFileText />
      résumé
    </a>
  </div>
</section>
<GithubContributions days={data.days} current={data.current} />
<Projects />
<section id="writing" class="index-section">
  <h2>Writing</h2>
  <Writing posts={data.posts} />
</section>
<section class="index-section notes">
  <h2>Get in touch</h2>
  <a href="mailto:abdalrahman.vim@gmail.com">abdalrahman.vim@gmail.com</a>
</section>
