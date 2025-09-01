import { describe, it, expect } from "vitest";
import { evaluateFlag } from "../lib/evaluator";

describe("evaluator", () => {
  it("returns default when disabled", () => {
    const flag: any = { key: "x", workspaceId: "ws", defaultValue: false, isEnabled: false, rules: [] };
    const res = evaluateFlag(flag, "u1", {});
    expect(res.value).toBe(false);
  });
});
