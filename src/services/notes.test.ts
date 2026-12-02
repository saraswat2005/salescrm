import { describe, it, expect, vi, beforeEach } from "vitest";
import { Role } from "@prisma/client";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    deal: { findUnique: vi.fn() },
    dealEvent: { create: vi.fn() },
  },
}));

import { prisma } from "@/lib/prisma";
import { addNote } from "./deals";

const owner = { id: "r1", email: "r1@crm.local", name: "R1", role: Role.rep };
const collab = { id: "r2", email: "r2@crm.local", name: "R2", role: Role.rep };
const unrelated = { id: "r3", email: "r3@crm.local", name: "R3", role: Role.rep };

describe("addNote", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects empty or whitespace-only note", async () => {
    await expect(addNote(owner, "d1", "   ")).rejects.toThrow(
      "Note text cannot be empty"
    );
  });

  it("rejects unrelated rep", async () => {
    vi.mocked(prisma.deal.findUnique).mockResolvedValue({
      id: "d1",
      ownerId: "r1",
      collaborators: [{ userId: "r2" }],
    } as never);

    await expect(addNote(unrelated, "d1", "Hello")).rejects.toThrow(
      "Deal not found or access denied"
    );
  });

  it("allows collaborator and stores text in metadata", async () => {
    vi.mocked(prisma.deal.findUnique).mockResolvedValue({
      id: "d1",
      ownerId: "r1",
      collaborators: [{ userId: "r2" }],
    } as never);
    vi.mocked(prisma.dealEvent.create).mockResolvedValue({
      id: "ev1",
      eventType: "note",
      metadata: { text: "Follow up tomorrow" },
    } as never);

    const res = await addNote(collab, "d1", "  Follow up tomorrow  ");
    expect(prisma.dealEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          dealId: "d1",
          actorId: "r2",
          eventType: "note",
          metadata: { text: "Follow up tomorrow" },
        }),
      })
    );
    expect(res.id).toBe("ev1");
  });
});
