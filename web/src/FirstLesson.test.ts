import { test, expect } from "vitest";
import { matchStep, checkWork } from "./FirstLesson";
test("math mode, grouping and index translation", () => {
  expect(matchStep(0, "k^2")).toBe(false);
  expect(matchStep(0, "$k^2$")).toBe(true);
  expect(matchStep(1, "$k^12$")).toBe(false);
  expect(matchStep(1, "$k^{12}$")).toBe(true);
  expect(matchStep(4, "$\\sum_{j=0}^2(j+3)^2$")).toBe(true);
});
test("check numbers, changed index and range separately", () => {
  const a = ["a", "3", "11", "5", "25", "7", "$\\sum_{j=0}^{4}(2j+3)$", "b"];
  expect(checkWork(a).every(Boolean)).toBe(true);
  a[5] = "6";
  expect(checkWork(a)[5]).toBe(false);
});
