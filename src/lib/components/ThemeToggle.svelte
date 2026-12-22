<script lang="ts">
  function toggle() {
    const root = document.documentElement;
    const theme = root.classList.contains("dark") ? "light" : "dark";
    // Hover fades would leave links in the old theme's color on the new background.
    root.classList.add("theme-switching");
    root.classList.replace(theme === "dark" ? "light" : "dark", theme);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => root.classList.remove("theme-switching")),
    );
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* Session only */
    }
  }
</script>

<button
  class="theme-toggle"
  aria-label="Toggle color theme"
  type="button"
  onclick={toggle}
>
  <svg
    aria-hidden="true"
    viewBox="0 0 20 20"
    width="20"
    height="20"
    fill="currentColor"
  >
    <path
      class="sun"
      fill-rule="evenodd"
      d="M9 0h2v3H9zM9 17h2v3H9zM0 9h3v2H0zM17 9h3v2h-3zM3 3h2v2H3zM15 3h2v2h-2zM3 15h2v2H3zM15 15h2v2h-2zM7 5h6v2h2v6h-2v2H7v-2H5V7h2zm1 2v1H7v4h1v1h4v-1h1V8h-1V7z"
    />
    <path
      class="moon"
      d="M7 1h5v2h-2v2H8v5h2v2h2v1h4v-2h3v3h-2v2h-2v2H6v-2H4v-2H2V6h2V4h3z"
    />
  </svg>
</button>
