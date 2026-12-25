import axe, { type Result } from "axe-core";

// WCAG 2.0, 2.1 and 2.2, levels A and AA.
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

function describeViolation(v: Result): string {
  const targets = v.nodes.map((n) => `    ${n.target.join(" ")}`).join("\n");
  return `[${v.impact}] ${v.id}: ${v.help}\n    ${v.helpUrl}\n${targets}`;
}

/**
 * Scans the current jsdom document against the WCAG A/AA rules. Critical
 * violations are returned for the test to fail on; anything milder is logged,
 * so it is visible in the CI output without blocking the build.
 */
export async function scanForCriticalViolations(page: string): Promise<string[]> {
  const { violations } = await axe.run(document, {
    runOnly: { type: "tag", values: WCAG_TAGS },
    // jsdom has no layout or stylesheet, so contrast cannot be measured here.
    rules: { "color-contrast": { enabled: false } },
  });
  const critical = violations.filter((v) => v.impact === "critical");
  const milder = violations.filter((v) => v.impact !== "critical");
  if (milder.length > 0) {
    console.warn(`a11y (${page}):\n${milder.map(describeViolation).join("\n")}`);
  }
  return critical.map(describeViolation);
}
