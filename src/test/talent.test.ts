import { describe, expect, it } from "vitest";

import { talentProfiles } from "@/data/talent";

describe("talent listing rules", () => {
  it("keeps prices out of every talent profile", () => {
    expect(talentProfiles.every((profile) => !("price" in profile))).toBe(true);
  });
});