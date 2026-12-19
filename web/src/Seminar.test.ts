import { test, expect } from "vitest";
import katex from "katex";
import { tasks, coefficients } from "./Seminar";

test("one challenge, two distinct hints and verification per non-exam day", () => {
  expect(tasks).toHaveLength(92);
  expect(new Set(tasks.map((t) => t.question)).size).toBe(92);
  tasks.forEach(({ number, question, h1, h2, test }, i) => {
    expect(number).toBe(i + 1);
    expect(h1 && h2 && test).toBeTruthy();
    expect(h1).not.toBe(h2);
    const parts = question.split("$");
    expect(parts.length % 2).toBe(1);
    for (let j = 1; j < parts.length; j += 2)
      katex.renderToString(parts[j], { throwOnError: true });
  });
});
test("coefficient lab preserves sums for every configuration", () => {
  for (let n = 2; n <= 8; n++)
    for (let p = 0; p <= 3; p++) {
      const c = coefficients(n, p);
      expect(c.reduce((s, v) => s + v, 0)).toBe(0);
      for (let j = 0; j <= n; j++) {
        let sum = 0;
        for (let k = 1; k <= n; k++)
          sum += k ** p * (Number(k === j) - Number(k - 1 === j));
        expect(c[j]).toBe(sum);
      }
    }
});
