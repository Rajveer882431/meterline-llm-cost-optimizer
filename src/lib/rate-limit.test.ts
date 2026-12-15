import { describe, expect, it } from "vitest";
import { checkRateLimit } from "./rate-limit";

describe("rate limiting", () => {
  it("allows requests up to the configured limit", () => {
    expect(checkRateLimit("test-a", 2).allowed).toBe(true);
    expect(checkRateLimit("test-a", 2).allowed).toBe(true);
    expect(checkRateLimit("test-a", 2).allowed).toBe(false);
  });
});
