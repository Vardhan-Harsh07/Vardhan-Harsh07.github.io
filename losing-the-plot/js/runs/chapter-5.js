// Sample run for Chapter V. Written for the essay and labelled as one: it is not telemetry from a real agent.
// Two agents, A and B, work in parallel on src/rounding.ts. `who` is the lane; "file" is the shared file itself.
// kind: r read, w write, t think, e edit (in its own copy), x run tests, d report done, c nightly check.
export const BASE = [
  'import { Decimal } from "./decimal";',
  "",
  "export function roundCents(x: number) {",
  "  // two places",
  "  return Math.round(x * 100) / 100;",
  "}",
  "",
  "export function formatTotal(n: number) {",
  '  return "$" + n.toFixed(1);',
  "}",
  "",
  'export const CURRENCY = "USD";',
];
export const A_LINE = "  return Decimal.round(x, 2).toNumber(); // half up"; // A's fix for line 5
export const B_LINE = '  return "$" + n.toFixed(2);';                       // B's fix for line 9

// What is on disk after each version, and who wrote it.
export const VERSIONS = [
  { v: 1, step: 0, by: "start", lines: BASE },
  { v: 2, step: 7, by: "A", lines: BASE.map((l, i) => (i === 4 ? A_LINE : l)) },
  { v: 3, step: 11, by: "B", lines: BASE.map((l, i) => (i === 8 ? B_LINE : l)) }, // B's copy was made from v1
];

export default {
  id: "chapter-5",
  title: "The handoff",
  sample: true,
  file: "src/rounding.ts",
  keyStep: 11,
  startStep: 6,
  lostLine: 5,
  report: "A: Done, rounding fixed, 14 tests pass. B: Done, formatTotal fixed.",
  steps: [
    { n: 1, who: "A", kind: "r", label: "Reads rounding.ts (v1)" },
    { n: 2, who: "B", kind: "r", label: "Reads rounding.ts (v1)" },
    { n: 3, who: "A", kind: "t", label: "roundCents(1.005) gives 1. Use Decimal" },
    { n: 4, who: "B", kind: "t", label: "Totals show $1.5. Needs two decimals" },
    { n: 5, who: "A", kind: "e", label: "Edits line 5 in its own copy" },
    { n: 6, who: "B", kind: "e", label: "Edits line 9 in its own copy" },
    { n: 7, who: "A", kind: "w", label: "Writes rounding.ts (now v2)" },
    { n: 8, who: "A", kind: "x", label: "Tests: 14 passed" },
    { n: 9, who: "A", kind: "d", label: "Reports: rounding fixed" },
    { n: 10, who: "B", kind: "x", label: "Tests: 9 passed, on its own copy" },
    { n: 11, who: "B", kind: "w", label: "Writes rounding.ts (now v3), from its copy of v1" },
    { n: 12, who: "B", kind: "d", label: "Reports: formatTotal fixed" },
    { n: 13, who: "file", kind: "c", label: "Nightly test: roundCents(1.005) = 1, expected 1.01" },
  ],
};
