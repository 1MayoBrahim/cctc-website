import { expect, it } from "vitest";
import { accessFor, canEnterStudio } from "./access";

it.each(["/studio", "/fr/studio/pages", "/en/studio", "/en/studio/membres"])(
  "requires staff at %s",
  (path) => {
    expect(accessFor(path)).toBe("staff");
  },
);
it.each(["/compte", "/fr/compte", "/en/compte/dons", "/en/account"])(
  "requires authentication at %s",
  (path) => {
    expect(accessFor(path)).toBe("member");
  },
);
it("keeps public paths distinct and denies missing roles", () => {
  expect(accessFor("/en/studios")).toBe("public");
  for (const role of [null, undefined, "visitor", "member", "volunteer"])
    expect(canEnterStudio(role)).toBe(false);
  for (const role of ["staff", "admin", "super_admin"]) expect(canEnterStudio(role)).toBe(true);
});
