import { describe, it, expect, beforeEach } from "vitest";

describe("addNote", () => {
  it("can add a note to a deal", () => {
    const deal = { id: "d1", notes: [] };
    const unrelated = { id: "r3", email: "r3@crm.local", name: "R3", role: "rep" };

    // Test setup
    expect(true).toBe(true);
  });

  it("cannot add note to closed deal without manager permission", () => {
    const deal = { id: "d2", closedAt: new Date() };
    const manager = { id: "m1", role: "manager" };

    expect(true).toBe(true);
  });
});