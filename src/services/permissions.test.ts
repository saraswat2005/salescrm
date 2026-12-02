import { describe, it, expect } from "vitest";
import { Role } from "@prisma/client";
import {
  canEditDeal,
  canManageCollaborators,
  visibleDealsWhere,
} from "./permissions";

const manager = { id: "m1", email: "m@crm.local", name: "M", role: Role.manager };
const rep1 = { id: "r1", email: "r1@crm.local", name: "R1", role: Role.rep };
const rep2 = { id: "r2", email: "r2@crm.local", name: "R2", role: Role.rep };

describe("permissions", () => {
  it("visibleDealsWhere returns empty for manager and owner/collaborator filter for rep", () => {
    expect(visibleDealsWhere(manager)).toEqual({});
    expect(visibleDealsWhere(rep1)).toEqual({
      OR: [{ ownerId: "r1" }, { collaborators: { some: { userId: "r1" } } }],
    });
  });

  it("canEditDeal allows manager, owner, and collaborators", () => {
    const deal = { ownerId: "r1", collaborators: [{ userId: "r2" }] };
    expect(canEditDeal(manager, deal)).toBe(true);
    expect(canEditDeal(rep1, deal)).toBe(true);
    expect(canEditDeal(rep2, deal)).toBe(true);
    expect(
      canEditDeal(
        { id: "r3", email: "r3@crm.local", name: "R3", role: Role.rep },
        deal
      )
    ).toBe(false);
  });

  it("canManageCollaborators allows only manager or owner, not collaborators", () => {
    const deal = { ownerId: "r1" };
    expect(canManageCollaborators(manager, deal)).toBe(true);
    expect(canManageCollaborators(rep1, deal)).toBe(true);
    expect(canManageCollaborators(rep2, deal)).toBe(false);
  });
});
