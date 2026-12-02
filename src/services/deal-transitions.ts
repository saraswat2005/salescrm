import { DealStage, Role } from "@prisma/client";

const STAGE_ORDER: DealStage[] = [
  DealStage.new,
  DealStage.qualified,
  DealStage.proposal,
  DealStage.negotiation,
];

export const STAGE_PROBABILITY: Record<DealStage, number> = {
  new: 0.1,
  qualified: 0.25,
  proposal: 0.5,
  negotiation: 0.75,
  won: 1.0,
  lost: 0.0,
};

export interface TransitionInput {
  from: DealStage;
  to: DealStage;
  role: Role;
  reason?: string | null;
  stageBeforeClose?: DealStage | null;
}

export type TransitionResult =
  | { ok: true; nextStage: DealStage; stageBeforeClose: DealStage | null; isReopen: boolean }
  | { ok: false; error: string };

export function validateTransition(input: TransitionInput): TransitionResult {
  const { from, to, role, reason, stageBeforeClose } = input;
  const trimmedReason = reason?.trim() ?? "";

  if (from === to) {
    return { ok: false, error: `Deal is already in stage '${from}'` };
  }

  // Closed deals: only manager can reopen to stageBeforeClose
  if (from === DealStage.won || from === DealStage.lost) {
    if (role !== Role.manager) {
      return { ok: false, error: "Only a manager can reopen a closed deal" };
    }
    const target = stageBeforeClose ?? DealStage.negotiation;
    if (to !== target) {
      return {
        ok: false,
        error: `Reopened deal must return to '${target}'`,
      };
    }
    return { ok: true, nextStage: target, stageBeforeClose: null, isReopen: true };
  }

  // Closing from negotiation
  if (to === DealStage.won || to === DealStage.lost) {
    if (from !== DealStage.negotiation) {
      return {
        ok: false,
        error: `Cannot move directly from '${from}' to '${to}'; must be in 'negotiation'`,
      };
    }
    return { ok: true, nextStage: to, stageBeforeClose: from, isReopen: false };
  }

  const fromIdx = STAGE_ORDER.indexOf(from);
  const toIdx = STAGE_ORDER.indexOf(to);

  if (toIdx === fromIdx + 1) {
    return { ok: true, nextStage: to, stageBeforeClose: null, isReopen: false };
  }

  if (toIdx > fromIdx + 1) {
    return {
      ok: false,
      error: `Cannot skip stages from '${from}' to '${to}'`,
    };
  }

  if (toIdx === fromIdx - 1) {
    if (!trimmedReason) {
      return {
        ok: false,
        error: "A reason is required when moving a deal backward",
      };
    }
    return { ok: true, nextStage: to, stageBeforeClose: null, isReopen: false };
  }

  return {
    ok: false,
    error: `Cannot move back more than one stage from '${from}' to '${to}'`,
  };
}
