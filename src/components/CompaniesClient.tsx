"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge, Button, Card, EmptyState, Input, Modal, Select, Toast } from "@/components/ui";

interface CompanyRow {
  id: string;
  name: string;
  industry: string | null;
  website: string | null;
  ownerId?: string | null;
  archivedAt: string | null;
}

export function CompaniesClient({
  companies,
  includeArchived,
  isManager,
  users,
}: {
  companies: CompanyRow[];
  includeArchived: boolean;
  isManager: boolean;
  users: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [website, setWebsite] = useState("");
  const [ownerId, setOwnerId] = useState(users[0]?.id ?? "");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(
    null
  );

  const filtered = companies.filter((c) =>
    c.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  async function createCompany(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/companies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        industry,
        website,
        ...(isManager && ownerId ? { ownerId } : {}),
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      setToast({ message: data?.error ?? "Failed to create company", type: "error" });
      return;
    }
    setName("");
    setIndustry("");
    setWebsite("");
    setShowCreate(false);
    setToast({ message: "Company created", type: "success" });
    router.refresh();
  }

  async function toggleArchive(id: string, isArchived: boolean) {
    const res = await fetch(`/api/companies/${id}/${isArchived ? "restore" : "archive"}`, {
      method: "POST",
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      setToast({ message: data?.error ?? "Action failed", type: "error" });
      return;
    }
    setToast({ message: isArchived ? "Company restored" : "Company archived", type: "success" });
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search companies..."
          className="max-w-xs"
        />
        <div className="flex items-center gap-3">
          <Link
            href={includeArchived ? "/companies" : "/companies?archived=true"}
            className="text-sm text-indigo-600 hover:underline"
          >
            {includeArchived ? "Hide archived" : "Show archived"}
          </Link>
          <Button onClick={() => setShowCreate(!showCreate)}>
            {showCreate ? "Close" : "New company"}
          </Button>
        </div>
      </div>

      <Modal open={showCreate} title="New Company" onClose={() => setShowCreate(false)}>
        <form onSubmit={createCompany} className="space-y-3">
          <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" />
          <Input value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="Industry" />
          <Input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="Website" />
          {isManager && users.length > 0 && (
            <Select
              options={users.map((user) => ({ value: user.id, label: user.name }))}
              value={ownerId}
              onChange={(e) => setOwnerId(e.target.value)}
              placeholder="Company owner"
            />
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setShowCreate(false)}>
              Cancel
            </Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Modal>

      <Card className="divide-y divide-slate-200">
        {filtered.length === 0 ? (
          <EmptyState message="No companies found." />
        ) : (
          filtered.map((c) => (
            <div key={c.id} className="p-4 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Link
                    href={`/companies/${c.id}`}
                    className="font-medium text-slate-900 hover:text-indigo-600 hover:underline"
                  >
                    {c.name}
                  </Link>
                  {c.archivedAt && <Badge tone="gray">Archived</Badge>}
                </div>
                <p className="text-xs text-slate-500">{c.industry ?? "—"}</p>
              </div>
              <div className="flex items-center gap-2">
                {isManager && (
                  <Button
                    variant="secondary"
                    className="text-xs px-2.5 py-1"
                    onClick={() => toggleArchive(c.id, Boolean(c.archivedAt))}
                  >
                    {c.archivedAt ? "Restore" : "Archive"}
                  </Button>
                )}
                <Link href={`/companies/${c.id}`} className="text-sm text-indigo-600 hover:underline">
                  View →
                </Link>
              </div>
            </div>
          ))
        )}
      </Card>

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}
