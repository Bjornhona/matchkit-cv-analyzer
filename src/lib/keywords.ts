/**
 * Deterministic keyword gap detection.
 *
 * "Which terms from the job description are missing from the CV" is a set
 * difference, not a judgement call. Computing it here instead of asking the
 * model makes it verifiable and removes the failure mode where the model
 * reports a term as missing that is sitting in the CV.
 *
 * Matching is vocabulary-based rather than open tokenisation: splitting the
 * job description on whitespace and subtracting stopwords surfaces noise
 * ("looking", "join", "team"). A curated skill vocabulary keeps output to
 * terms a candidate could actually act on. The trade-off is recall — a
 * technology absent from VOCABULARY below will never be reported, so the list
 * needs occasional maintenance.
 */

interface SkillTerm {
  /** Canonical form shown to the user. */
  label: string;
  /** Surface forms that count as the same skill. `label` is matched implicitly. */
  aliases?: string[];
  /**
   * Set false when the label is an ordinary English word and would match
   * running prose — "Go", "Next", "Node" on their own produce false hits from
   * "go to", "next steps", "node in the tree". Such terms are detected only
   * through their unambiguous aliases.
   */
  matchLabel?: boolean;
}

const VOCABULARY: SkillTerm[] = [
  // Languages
  { label: "TypeScript", aliases: ["TS"] },
  { label: "JavaScript", aliases: ["JS", "ECMAScript"] },
  { label: "HTML", aliases: ["HTML5"] },
  { label: "CSS", aliases: ["CSS3"] },
  { label: "Python" },
  { label: "Go", aliases: ["Golang"], matchLabel: false },
  { label: "Rust" },
  { label: "Java" },
  { label: "C#", aliases: [".NET"] },
  { label: "PHP" },
  { label: "Ruby" },
  { label: "SQL" },
  { label: "Swift", aliases: ["Swift programming", "SwiftUI"], matchLabel: false },
  { label: "Kotlin" },

  // Frameworks and libraries
  { label: "React", aliases: ["React.js", "ReactJS"] },
  { label: "Next.js", aliases: ["NextJS"] },
  { label: "Vue", aliases: ["Vue.js", "VueJS"] },
  { label: "Angular" },
  { label: "Svelte", aliases: ["SvelteKit"] },
  { label: "Remix", aliases: ["Remix.run"], matchLabel: false },
  { label: "Astro", aliases: ["Astro.build"], matchLabel: false },
  { label: "Node.js", aliases: ["NodeJS"] },
  { label: "Express", aliases: ["Express.js", "ExpressJS"], matchLabel: false },
  { label: "NestJS", aliases: ["Nest.js"] },
  { label: "React Native" },
  { label: "Redux" },
  { label: "Zustand" },
  { label: "TanStack Query", aliases: ["React Query"] },
  { label: "tRPC" },
  { label: "GraphQL", aliases: ["Apollo"] },
  { label: "REST", aliases: ["REST API", "RESTful"] },
  { label: "Server Components", aliases: ["RSC", "React Server Components"] },
  { label: "App Router" },

  // Styling
  { label: "Tailwind", aliases: ["Tailwind CSS", "TailwindCSS"] },
  { label: "Sass", aliases: ["SCSS"] },
  { label: "CSS Modules" },
  { label: "styled-components" },
  { label: "Design tokens" },
  { label: "Design system" },
  { label: "Storybook" },
  { label: "Figma" },

  // Testing
  { label: "Vitest" },
  { label: "Jest" },
  { label: "Playwright" },
  { label: "Cypress" },
  { label: "Testing Library", aliases: ["React Testing Library", "RTL"] },
  { label: "Unit testing", aliases: ["unit tests"] },
  { label: "Integration testing", aliases: ["integration tests"] },
  { label: "End-to-end testing", aliases: ["E2E", "end to end testing"] },
  { label: "TDD", aliases: ["test-driven development"] },

  // Quality, performance, accessibility
  { label: "Accessibility", aliases: ["a11y"] },
  { label: "WCAG", aliases: ["WCAG 2.1", "WCAG 2.1 AA", "WCAG 2.2"] },
  { label: "ARIA" },
  { label: "Core Web Vitals", aliases: ["LCP", "CLS", "INP"] },
  { label: "Performance budgets" },
  { label: "Lighthouse" },
  { label: "SEO" },
  { label: "Web performance", aliases: ["performance optimisation", "performance optimization"] },

  // Infrastructure and tooling
  { label: "CI/CD", aliases: ["continuous integration", "continuous delivery"] },
  { label: "GitHub Actions" },
  { label: "Docker" },
  { label: "Kubernetes", aliases: ["K8s"] },
  { label: "AWS" },
  { label: "Vercel" },
  { label: "Terraform" },
  { label: "Turborepo" },
  { label: "Monorepo" },
  { label: "Webpack" },
  { label: "Vite" },
  { label: "ESLint" },
  { label: "Prettier" },
  { label: "Git" },

  // Data
  { label: "PostgreSQL", aliases: ["Postgres"] },
  { label: "MySQL" },
  { label: "MongoDB" },
  { label: "Redis" },
  { label: "Prisma" },
  { label: "Drizzle" },
  { label: "Supabase" },
  { label: "Firebase" },

  // Practice and process
  { label: "Mentoring", aliases: ["mentorship", "mentor", "coaching"] },
  { label: "Code review", aliases: ["code reviews"] },
  { label: "Agile", aliases: ["Scrum", "Kanban"] },
  { label: "Technical writing", aliases: ["documentation"] },
  { label: "Stakeholder management" },
  { label: "i18n", aliases: ["internationalisation", "internationalization", "localisation", "localization"] },
  { label: "Micro-frontends", aliases: ["micro frontends"] },
  { label: "Web components" },
  { label: "PWA", aliases: ["progressive web app"] },
  { label: "WebSockets" },
  { label: "OAuth", aliases: ["OIDC", "SSO"] },
  { label: "Authentication", aliases: ["auth"] },
];

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Build a matcher for one surface form.
 *
 * `\b` is unreliable here because many terms end in punctuation ("Next.js",
 * "CI/CD", "C#") where the trailing character is already a non-word character.
 * Explicit alphanumeric lookarounds work for those and still stop "React" from
 * matching inside "Reactive". Interior whitespace is allowed to vary so
 * "App  Router" and "App Router" both match.
 */
function buildMatcher(surfaceForm: string): RegExp {
  const pattern = escapeRegExp(surfaceForm.trim()).replace(/\s+/g, "\\s+");
  return new RegExp(`(?<![a-zA-Z0-9])${pattern}(?![a-zA-Z0-9])`, "i");
}

const COMPILED = VOCABULARY.map((term) => ({
  label: term.label,
  matchers: [
    ...(term.matchLabel === false ? [] : [term.label]),
    ...(term.aliases ?? []),
  ].map(buildMatcher),
}));

const appears = (text: string, matchers: RegExp[]) =>
  matchers.some((matcher) => matcher.test(text));

/** Longest match any of a term's surface forms makes in `text`. */
function longestMatch(
  text: string,
  matchers: RegExp[]
): { start: number; end: number } | null {
  let best: { start: number; end: number } | null = null;

  for (const matcher of matchers) {
    const match = matcher.exec(text);
    if (!match) continue;

    const candidate = { start: match.index, end: match.index + match[0].length };
    const length = candidate.end - candidate.start;

    if (!best || length > best.end - best.start) best = candidate;
  }

  return best;
}

/**
 * Terms present in the job description but absent from the CV, ordered by
 * where they first appear in the job description so the most prominent
 * requirements lead.
 */
export function findMissingKeywords(
  cv: string,
  jd: string,
  limit = 8
): string[] {
  const found: { label: string; start: number; end: number }[] = [];

  for (const term of COMPILED) {
    if (appears(cv, term.matchers)) continue;

    const span = longestMatch(jd, term.matchers);
    if (!span) continue;

    found.push({ label: term.label, ...span });
  }

  // Drop terms whose match sits inside a longer one: "Tailwind CSS" in the job
  // description should surface as "Tailwind", not as "Tailwind" and "CSS".
  // Longest first, so the more specific term always wins the overlap.
  const bySpecificity = [...found].sort(
    (a, b) => b.end - b.start - (a.end - a.start)
  );

  const kept: typeof found = [];
  for (const term of bySpecificity) {
    const isContained = kept.some(
      (other) => term.start >= other.start && term.end <= other.end
    );
    if (!isContained) kept.push(term);
  }

  return kept
    .sort((a, b) => a.start - b.start)
    .slice(0, limit)
    .map((term) => term.label);
}

/**
 * Whether an arbitrary term appears in `text`, using the same matching rules
 * as the vocabulary. Exported so model-supplied terms can be held to exactly
 * the standard the local terms are.
 */
export function containsTerm(text: string, term: string): boolean {
  const trimmed = term.trim();
  if (!trimmed) return false;
  return buildMatcher(trimmed).test(text);
}

/** Model suggestions longer than this read as prose, not as ATS keywords. */
const MAX_SUPPLEMENT_WORDS = 4;
const MAX_SUPPLEMENT_CHARS = 40;

/**
 * The vocabulary above cannot report a technology it does not know, so a job
 * description built on an unlisted stack (Elixir, Phoenix, ...) yields nothing.
 * The model has no such ceiling, but on its own it can report a term that is
 * already in the CV, or one that never appeared in the job description.
 *
 * So: local terms form the verified core, and model terms fill the remaining
 * slots only if they survive the same checks — traceable to the job
 * description, genuinely absent from the CV, and not already covered.
 */
export function mergeKeywords(
  cv: string,
  jd: string,
  modelKeywords: string[] = [],
  limit = 8
): string[] {
  const kept = findMissingKeywords(cv, jd, limit);

  for (const raw of modelKeywords) {
    if (kept.length >= limit) break;

    const term = raw.trim().replace(/\s+/g, " ");
    if (!term || term.length > MAX_SUPPLEMENT_CHARS) continue;
    if (term.split(" ").length > MAX_SUPPLEMENT_WORDS) continue;

    // Traceable: the model must be quoting the job description, not inventing
    // a requirement that was never stated.
    if (!containsTerm(jd, term)) continue;

    // Absent: the check that makes a model-supplied term trustworthy. This is
    // the failure mode the local vocabulary was introduced to remove, so the
    // supplement is held to it too.
    if (containsTerm(cv, term)) continue;

    // Novel: skip anything the vocabulary already reported, in either
    // direction ("Tailwind" already covers a suggested "Tailwind CSS").
    const alreadyCovered = kept.some(
      (existing) => containsTerm(existing, term) || containsTerm(term, existing)
    );
    if (alreadyCovered) continue;

    kept.push(term);
  }

  return kept;
}
