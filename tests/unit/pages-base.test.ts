import { expect, test } from "vitest";
import { pagesBase } from "../../pages-base.js";

test.each([
  [undefined, ""],
  ["/", ""],
  ["/IS218IntegratedGame/", "/IS218IntegratedGame"],
])("normalizes the Pages base %s to %s", (input, expected) =>
  expect(pagesBase(input)).toBe(expected),
);
