import { expect, test } from "vitest";
import { clamp } from "../src/index.ts";

test("clamp keeps a value inside its limits", () => {
  expect([clamp(-1, 0, 10), clamp(5, 0, 10), clamp(11, 0, 10)]).toEqual([0, 5, 10]);
});
