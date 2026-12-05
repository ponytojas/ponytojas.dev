export function personSchema(site: URL) {
  return {
    "@type": "Person",
    "@id": new URL("/#person", site).href,
    name: "Daniel Villalobos",
    jobTitle: "Senior software engineer",
    url: site.href,
    sameAs: [
      "https://github.com/ponytojas",
      "https://www.linkedin.com/in/ponytojas/",
    ],
  };
}
