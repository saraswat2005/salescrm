"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DealStage } from "@prisma/client";
import { formatMoney } from "@/lib/format";
import { Button, Card, EmptyState, Input, Select, StageBadge, Toast } from "@/components/ui";

const NEXT_STAGE: Partial<Record<DealStage, DealStage>> = {
  new: "qualified",
  qualified: "proposal",
  proposal: "negotiation",
};

const PREV_STAGE: Partial<Record<DealStage, DealStage>> = {
  qualified: "new",
  proposal: "qualified",
  negotiation: "proposal",
};

interface DealDetailClientProps {
  deal: {
    id: string;
    title: string;
    stage: DealStage;
    value: string;
    expectedCloseDate: string | null;
    company: { id: string; name: string };
    owner: { id: string; name: string; email: string };
    collaborators: { user: { id: string; name: string; email: string } }[];
    events: {
      id: string;
      eventType: string;
      fromStage: DealStage | null;
      toStage: DealStage | null;
      reason: string | null;
      metadata: unknown;
      createdAt: string;
      actor: { id: string; name: string };
    }[];
  };
  currentUserId: string;
  isManager: boolean;
  allUsers: { id: string; name: string }[];
}

export function DealDetailClient({
  deal,
  currentUserId,
  isManager,
  allUsers,
}: DealDetailClientProps) {
  const router = useRouter();
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(
    null
  );
  const [backOpen, setBackOpen] = useState(false);
  const [backReason, setBackReason] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(deal.title);
  const [editValue, setEditValue] = useState(deal.value);
  const [editCloseDate, setEditCloseDate] = useState(deal.expectedCloseDate ?? "");
  const [noteText, setNoteText] = useState("");
  const [collabUserId, setCollabUserId] = useState(allUsers[0]?.id ?? "");
  const [reassignUserId, setReassignUserId] = useState(deal.owner.id);

  const isClosed = deal.stage === "won" || deal.stage === "lost";
  const canManageCollabs = isManager || deal.owner.id === currentUserId;
  const nextStage = NEXT_STAGE[deal.stage];
  const prevStage = PREV_STAGE[deal.stage];

  async function callApi(url: string, method: string, body?: unknown, successMsg?: string) {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      setToast({ message: data?.error ?? "Action failed", type: "error" });
      return false;
    }
    if (successMsg) setToast({ message: successMsg, type: "success" });
    router.refresh();
    return true;
  }

  return (
    <main className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <Link href={`/companies/${deal.company.id}`} className="text-sm text-indigo-600 hover:underline">
          ← {deal.company.name}
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-4 mt-2">
          <h1 className="text-2xl font-semibold text-slate-900">{deal.title}</h1>
          <span className="text-xl font-mono font-semibold text-slate-900">
            {formatMoney(deal.value)}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 mt-1.5">
          <StageBadge stage={deal.stage} />
          <span>• Owner: {deal.owner.name}</span>
          {deal.expectedCloseDate && <span>• Close: {deal.expectedCloseDate}</span>}
        </div>
      </div>

      <Card className="p-4 flex flex-wrap gap-2">
        {!isClosed && nextStage && (
          <Button
            onClick={() =>
              callApi(`/api/deals/${deal.id}/stage`, "POST", { toStage: nextStage }, "Stage advanced")
            }
          >
            Advance ({nextStage})
          </Button>
        )}
        {!isClosed && prevStage && (
          <Button variant="secondary" onClick={() => setBackOpen(true)}>
            Move back ({prevStage})
          </Button>
        )}
        {deal.stage === "negotiation" && (
          <>
            <Button
              onClick={() =>
                callApi(`/api/deals/${deal.id}/stage`, "POST", { toStage: "won" }, "Marked Won")
              }
            >
              Mark Won
            </Button>
            <Button
              variant="danger"
              onClick={() =>
                callApi(`/api/deals/${deal.id}/stage`, "POST", { toStage: "lost" }, "Marked Lost")
              }
            >
              Mark Lost
            </Button>
          </>
        )}
        {isClosed && isManager && (
          <>
            <Button
              variant="secondary"
              onClick={() => callApi(`/api/deals/${deal.id}/reopen`, "POST", {}, "Deal reopened")}
            >
              Reopen
            </Button>
            <Button
              variant="danger"
              onClick={async () => {
                const deleted = await callApi(
                  `/api/deals/${deal.id}`,
                  "DELETE",
                  {},
                  "Deal archived"
                );
                if (deleted) router.push("/deals");
              }}
            >
              Archive deal
            </Button>
          </>
        )}
        <Button variant="secondary" onClick={() => setEditOpen(!editOpen)}>
          Edit
        </Button>
      </Card>

      {editOpen && (
        <Card className="p-4 space-y-3">
          <h3 className="font-medium text-sm">Edit Deal</h3>
          <div className="grid sm:grid-cols-3 gap-2">
            <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} placeholder="Title" />
            <Input value={editValue} onChange={(e) => setEditValue(e.target.value)} placeholder="Value" />
            <Input
              type="date"
              value={editCloseDate}
              onChange={(e) => setEditCloseDate(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button
              onClick={async () => {
                const ok = await callApi(
                  `/api/deals/${deal.id}`,
                  "PATCH",
                  {
                    title: editTitle,
                    value: editValue,
                    expectedCloseDate: editCloseDate || null,
                  },
                  "Deal updated"
                );
                if (ok) setEditOpen(false);
              }}
            >
              Save
            </Button>
            <Button variant="secondary" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {isManager && (
        <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-700">Reassign Owner</span>
          <div className="flex items-center gap-2">
            <Select
              options={allUsers.map((u) => ({ value: u.id, label: u.name }))}
              value={reassignUserId}
              onChange={(e) => setReassignUserId(e.target.value)}
              placeholder="All users"
            >
            </Select>
            <Button
              variant="secondary"
              onClick={() =>
                callApi(
                  "/api/deals/bulk",
                  "POST",
                  { action: "reassign", dealIds: [deal.id], newOwnerId: reassignUserId },
                  "Owner reassigned"
                )
              }
            >
              Reassign
            </Button>
          </div>
        </Card>
      )}

      <Card className="p-4 space-y-3">
        <h2 className="font-medium text-slate-900">
          Collaborators ({deal.collaborators.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          {deal.collaborators.length === 0 ? (
            <span className="text-sm text-slate-500">No collaborators</span>
          ) : (
            deal.collaborators.map((c) => (
              <span
                key={c.user.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700"
              >
                {c.user.name}
                {canManageCollabs && (
                  <button
                    onClick={() =>
                      callApi(
                        `/api/deals/${deal.id}/collaborators`,
                        "DELETE",
                        { userId: c.user.id },
                        "Collaborator removed"
                      )
                    }
                    className="text-slate-400 hover:text-red-600"
                  >
                    ✕
                  </button>
                )}
              </span>
            ))
          )}
        </div>
        {canManageCollabs && allUsers.length > 0 && (
          <div className="flex items-center gap-2 pt-1">
            <Select
              options={allUsers.map((u) => ({ value: u.id, label: u.name }))}
              value={collabUserId}
              onChange={(e) => setCollabUserId(e.target.value)}
              placeholder="All users"
            >
            </Select>
            <Button
              variant="secondary"
              onClick={() =>
                callApi(
                  `/api/deals/${deal.id}/collaborators`,
                  "POST",
                  { userId: collabUserId },
                  "Collaborator added"
                )
              }
            >
              Add collaborator
            </Button>
          </div>
        )}
      </Card>

      <Card className="p-4 space-y-3">
        <h2 className="font-medium text-slate-900">Add Note</h2>
        <textarea
          rows={3}
          maxLength={2000}
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Write a note..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
        />
        <Button
          onClick={async () => {
            const ok = await callApi(
              `/api/deals/${deal.id}/notes`,
              "POST",
              { text: noteText },
              "Note added"
            );
            if (ok) setNoteText("");
          }}
        >
          Add note
        </Button>
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-medium text-slate-900">
          Timeline ({deal.events.length})
        </h2>
        <Card className="divide-y divide-slate-200">
          {deal.events.length === 0 ? (
            <EmptyState message="No events recorded." />
          ) : (
            deal.events.map((ev) => (
              <div key={ev.id} className="p-4 text-sm space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-900">
                    {ev.eventType}
                    {ev.fromStage && ev.toStage
                      ? ` (${ev.fromStage} → ${ev.toStage})`
                      : ev.toStage
                        ? ` (${ev.toStage})`
                        : ""}
                  </span>
                  <span className="text-xs text-slate-500">
                    {ev.createdAt.slice(0, 16).replace("T", " ")}
                  </span>
                </div>
                <p className="text-xs text-slate-600">By {ev.actor.name}</p>
                {ev.reason && (
                  <p className="text-slate-700 bg-slate-50 p-2 rounded-lg text-xs">
                    {ev.reason}
                  </p>
                )}
                {ev.eventType === "note" &&
                ev.metadata !== null &&
                typeof ev.metadata === "object" &&
                "text" in ev.metadata ? (
                  <p className="text-slate-800 bg-slate-50 p-2.5 rounded-lg text-sm">
                    {String((ev.metadata as { text: unknown }).text)}
                  </p>
                ) : null}
              </div>
            ))
          )}
        </Card>
      </section>

      {backOpen && prevStage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <Card className="w-full max-w-sm p-5 space-y-4">
            <h3 className="text-base font-semibold">Move back to {prevStage}</h3>
            <Input
              value={backReason}
              onChange={(e) => setBackReason(e.target.value)}
              placeholder="Reason (required)"
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setBackOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  const ok = await callApi(
                    `/api/deals/${deal.id}/stage`,
                    "POST",
                    { toStage: prevStage, reason: backReason },
                    "Moved back"
                  );
                  if (ok) {
                    setBackOpen(false);
                    setBackReason("");
                  }
                }}
              >
                Confirm
              </Button>
            </div>
          </Card>
        </div>
      )}

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </main>
  );
}
