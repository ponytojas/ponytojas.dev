/** Printing inks. Each one belongs to a project and to a stage of the career. */
export type Ink = "red" | "green" | "yellow" | "blue" | "pink" | "sky";

/** Same values as styles/tokens.css: meta tags cannot read CSS variables. */
export const inkColor: Record<Ink, string> = {
  red: "#f8431d",
  green: "#00734c",
  yellow: "#ffc31f",
  blue: "#2340dc",
  pink: "#ff9fc6",
  sky: "#8ed0ff",
};

export type CareerEntry = {
  slug: string;
  /** First calendar year credited to this company in the hero. */
  since: number;
  ink: Ink;
  company: string;
  role: string;
  time: string;
  summary: string;
  tags: string[];
  website: string;
};

export const careerEntries: CareerEntry[] = [
  {
    slug: "lumibit",
    since: 2024,
    ink: "blue",
    company: "Lumibit Digital",
    role: "Senior Fullstack Engineer · Principal Architect",
    time: "2024 — Now",
    summary:
      "Building private cloud products used by thousands of BMW engineers: vehicle topology explorers, feature lifecycle tooling, background data pipelines and test-fleet planning systems.",
    website: "https://lumibit.io/",
    tags: ["Architecture", "TypeScript", "React", "Mongo", "PostgreSQL", "GraphQL", "Redis", "SVG"],
  },
  {
    slug: "etra",
    since: 2023,
    ink: "sky",
    company: "ETRA I+D",
    role: "Senior Software Engineer - Technical Lead",
    time: "2023 — 2024",
    summary:
      "Led engineering for European smart-city research: public-transport digital twins, real-time telemetry, geospatial decision tools and secure DataSpace integrations.",
    website: "https://www.grupoetra.com/",
    tags: ["Digital twins", "Deck.GL", "Kubernetes", "IoT", "Meteor", "DataSpaces", "IDSA"],
  },
  {
    slug: "bounsel",
    since: 2022,
    ink: "yellow",
    company: "Bounsel",
    role: "Software Engineer",
    time: "2022 — 2023",
    summary:
      "Modernized a LegalTech platform, led its move to a Nuxt 3 monorepo and owned dynamic Smart Forms from product definition through delivery.",
    website: "https://www.bounsel.com/es/",
    tags: ["Nuxt", "Monorepos", "Performance", "Product"],
  },
  {
    slug: "thermohuman",
    since: 2021,
    ink: "red",
    company: "Thermohuman",
    role: "Software engineer",
    time: "2021 — 2022",
    summary:
      "Built health-tech features used by elite sports teams, improved thermal-image analytics and moved a legacy interface toward a tested React application.",
    website: "https://thermohuman.com/",
    tags: [
      "React",
      "HealthTech",
      "Testing",
      "Imaging",
      "PHP",
      "Python",
      "C++",
      "MySQL",
      "Product",
      "Architecture",
    ],
  },
  {
    slug: "anova",
    since: 2019,
    ink: "green",
    company: "Anova IT Consulting",
    role: "Fullstack developer",
    time: "2019 — 2021",
    summary:
      "Delivered enterprise web platforms, IoT dashboards and hybrid mobile apps while mentoring junior developers and shaping projects with clients.",
    website: "https://www.anovagroup.es/",
    tags: ["Node.js", "PostgreSQL", "IoT", "React Native", "Python", "edX", "PHP"],
  },
  {
    slug: "narrativa",
    since: 2017,
    ink: "pink",
    company: "Narrativa",
    role: "AI researcher",
    time: "2017 — 2019",
    summary:
      "Worked between software and data science on NLG systems that transformed live football data into automated sports journalism.",
    website: "https://www.narrativa.com/",
    tags: ["Python", "NLG", "ETL", "Data", "Matlab", "AI"],
  },
];

/** The hero counts ten years, one per letter of VILLALOBOS. */
const careerEnd = careerEntries.at(-1)!.since + "VILLALOBOS".length;

/** Companies, oldest first, with the years the hero gives each one. */
export const careerStages = careerEntries.toReversed().map(({ ink, since }, order, all) => ({
  ink,
  years: (all[order + 1]?.since ?? careerEnd) - since,
}));

export const engineeringPrinciples = [
  {
    number: "01",
    title: "Reduce noise",
    detail: "Complexity needs an editor.",
  },
  {
    number: "02",
    title: "Design for failure",
    detail: "Reliable beats impressive.",
  },
  { number: "03", title: "Make it useful", detail: "Usage is the final test." },
];
