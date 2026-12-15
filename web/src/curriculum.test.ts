import { expect, test } from "vitest";
import katex from "katex";
import { weeks, formulaFor } from "./curriculum";

test("every week includes four tasks and a valid TeX example", () => {
  expect(weeks).toHaveLength(24);
  weeks.forEach((week, index) => {
    expect(week.days).toHaveLength(4);
    for (const day of week.days) expect(day.assignment.trim()).toBeTruthy();
    const source = formulaFor(index * 4 + 1);
    expect(source).toBeTruthy();
    expect(katex.renderToString(source, { throwOnError: true })).toContain(
      "katex",
    );
  });
});
