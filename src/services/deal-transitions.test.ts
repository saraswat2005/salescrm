import { describe, it, expect } from "vitest";
import { validateTransition } from "./deal-transitions";

// Define test enums locally since Prisma client mock isn't loading properly
enum DealStage {
  new = "new",
  qualified = "qualified",
  proposal = "proposal",
  negotiation = "negotiation",
  won = "won",
  lost = "lost",
}

enum Role {
  rep = "rep",
  manager = "manager",
}

describe("validateTransition", () => {
  it("allows forward by exactly one stage", () => {
    const res = validateTransition({
      from: DealStage.new,
      to: DealStage.qualified,
      role: Role.rep,
    });
    expect(res).toEqual({
      ok: true,
      nextStage: DealStage.qualified,
      stageBeforeClose: null,
      isReopen: false,
    });
  });

  it("allows negotiation -> won and negotiation -> lost", () => {
    expect(
      validateTransition({
        from: DealStage.negotiation,
        to: DealStage.won,
        role: Role.rep,
      })
    ).toEqual({
      ok: true,
      nextStage: DealStage.won,
      stageBeforeClose: DealStage.negotiation,
      isReopen: false,
    });

    expect(
      validateTransition({
        from: DealStage.negotiation,
        to: DealStage.lost,
        role: Role.rep,
      })
    ).toEqual({
      ok: true,
      nextStage: DealStage.lost,
      stageBeforeClose: DealStage.negotiation,
      isReopen: false,
    });
  });

  it("rejects skipping forward", () => {
    const res = validateTransition({
      from: DealStage.new,
      to: DealStage.proposal,
      role: Role.rep,
    });
    expect(res.ok).toBe(false);
  });

  it("rejects moving back 2 stages", () => {
    const res = validateTransition({
      from: DealStage.proposal,
      to: DealStage.new,
      role: Role.rep,
      reason: "Client changed scope",
    });
    expect(res.ok).toBe(false);
  });

  it("rejects moving back 1 stage without reason", () => {
    const res = validateTransition({
      from: DealStage.proposal,
      to: DealStage.qualified,
      role: Role.rep,
      reason: "   ",
    });
    expect(res.ok).toBe(false);
  });

  it("allows moving back 1 stage with reason", () => {
    const res = validateTransition({
      from: DealStage.proposal,
      to: DealStage.qualified,
      role: Role.rep,
      reason: "Need more discovery",
    });
    expect(res.ok).toBe(true);
  });

  it("rejects reopening closed deal by rep", () => {
    const res = validateTransition({
      from: DealStage.won,
      to: DealStage.negotiation,
      role: Role.rep,
      stageBeforeClose: DealStage.negotiation,
    });
    expect(res.ok).toBe(false);
  });

  it("allows reopening closed deal by manager to stageBeforeClose", () => {
    const res = validateTransition({
      from: DealStage.lost,
      to: DealStage.negotiation,
      role: Role.manager,
      stageBeforeClose: DealStage.negotiation,
    });
    expect(res).toEqual({
      ok: true,
      nextStage: DealStage.negotiation,
      stageBeforeClose: null,
      isReopen: true,
    });
  });
});