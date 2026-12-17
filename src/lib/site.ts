export const siteOrigin = "https://www.abdlrhmn.dev";
export const author = {
  "@type": "Person",
  "@id": siteOrigin + "/#author",
  name: "Abdalrahman Mahmoud",
  jobTitle: "Software Engineer",
  url: siteOrigin + "/",
};

// A literal '<' in a post title could otherwise end the JSON-LD script.
export function structuredData(data: Record<string, unknown>) {
  const json = JSON.stringify({
    "@context": "https://schema.org",
    ...data,
  }).replaceAll("<", "\\u003c");
  return `<script type="application/ld+json">${json}</script>`;
}
