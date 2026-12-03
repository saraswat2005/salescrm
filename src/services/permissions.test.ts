import { describe, expect, it } from "vitest";
import { Role } from "@prisma/client";
import {
  canEditDeal,
  canManageCollaborators,
  visibleCompaniesWhere,
  visibleDealsWhere,
} from "./permissions";

const manager = {
  id: "manager-1",
  email: "manager@example.test",
  name: "Manager",
  role: Role.manager,
};
const rep = {
  id: "rep-1",
  email: "rep@example.test",
  name: "Rep",
  role: Role.rep,
};

describe("permissions", () => {
  it("limits deals to active records and manager-wide visibility", () => {
    expect(visibleDealsWhere(manager)).toEqual({ deletedAt: null });
    expect(visibleDealsWhere(rep)).toEqual({
      AND: [
        { deletedAt: null },
        {
          OR: [
            { ownerId: rep.id },
            { collaborators: { some: { userId: rep.id } } },
          ],
        },
      ],
    });
  });

  it("lets reps see companies they own or those with visible deals", () => {
    expect(visibleCompaniesWhere(manager)).toEqual({});
    expect(visibleCompaniesWhere(rep)).toEqual({
      OR: [
        { ownerId: rep.id },
        { deals: { some: visibleDealsWhere(rep) } },
      ],
    });
  });

  it("allows managers, owners, and collaborators to edit deals", () => {
    expect(canEditDeal(manager, { ownerId: "another-rep" })).toBe(true);
    expect(canEditDeal(rep, { ownerId: rep.id })).toBe(true);
    expect(
      canEditDeal(rep, {
        ownerId: "another-rep",
        collaborators: [{ userId: rep.id }],
      })
    ).toBe(true);
    expect(canEditDeal(rep, { ownerId: "another-rep" })).toBe(false);
  });

  it("allows only managers and deal owners to manage collaborators", () => {
    expect(canManageCollaborators(manager, { ownerId: "another-rep" })).toBe(true);
    expect(canManageCollaborators(rep, { ownerId: rep.id })).toBe(true);
    expect(canManageCollaborators(rep, { ownerId: "another-rep" })).toBe(false);
  });
});
