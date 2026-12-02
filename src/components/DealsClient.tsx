"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DealStage } from "@prisma/client";
import { formatMoney } from "@/lib/format";
import { apiFetch, invalidateQueries, useQuery } from "@/lib/api";
import {
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Select,
  StageBadge,
  Table,
  Toast,
} from "@/components/ui";

export interface DealRow {
  id: string;
  title: string;
  stage: DealStage;
  value: string;
  expectedCloseDate: string | null;
  updatedAt: string;
  company: { id: string; name: string };
  owner: { id: string; name: string };
}

interface DealsClientProps {
  deals: DealRow[];
  total: number;
  page: number;
  pageSize: number;
  mine: boolean;
  isManager: boolean;
  companies: { id: string; name: string }[];
  users: { id: string; name: string }[];
  initialFilters: {
    search: string;
    companyId: string;
    stage: string;
    ownerId: string;
    sortBy: string;
    sortOrder: string;
  };
}

export function DealsClient({
  deals: initialDeals,
  total: initialTotal,
  page: initialPage,
  pageSize,
  mine,
  isManager,
  companies,
  users,
  initialFilters,
}: DealsClientProps) {
  const [searchInput, setSearchInput] = useState(initialFilters.search);
  const [search, setSearch] = useState(initialFilters.search);
  const [companyId, setCompanyId] = useState(initialFilters.companyId);
  const [stage, setStage] = useState(initialFilters.stage);
  const [ownerId, setOwnerId] = useState(initialFilters.ownerId);
  const [sortBy, setSortBy] = useState(initialFilters.sortBy);
  const [sortOrder, setSortOrder] = useState(initialFilters.sortOrder);
  const [page, setPage] = useState(initialPage);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkOwnerId, setBulkOwnerId] = useState(users[0]?.id ?? "");
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkResults, setBulkResults] = useState<
    { id: string; ok: boolean; reason?: string }[] | null
  >(null);
  const [newDealOpen, setNewDealOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCompanyId, setNewCompanyId] = useState(companies[0]?.id ?? "");
  const [newValue, setNewValue] = useState("");
  const [newCloseDate, setNewCloseDate] = useState("");
  const [creating, setCreating] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(
    null
  );

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (mine) params.set("mine", "true");
    if (search) params.set("search", search);
    if (companyId) params.set("companyId", companyId);
    if (stage) params.set("stage", stage);
    if (ownerId) params.set("ownerId", ownerId);
    if (sortBy) params.set("sortBy", sortBy);
    if (sortOrder) params.set("sortOrder", sortOrder);
    if (page > 1) params.set("page", String(page));
    return params.toString();
  }, [mine, search, companyId, stage, ownerId, sortBy, sortOrder, page]);

  useEffect(() => {
    const url = queryString ? `/deals?${queryString}` : "/deals";
    window.history.replaceState(null, "", url);
  }, [queryString]);

  const { data, loading, refetch } = useQuery<{ deals: DealRow[]; total: number }>(
    `/api/deals?${queryString}`,
    { initialData: { deals: initialDeals, total: initialTotal } }
  );

  const deals = data?.deals ?? initialDeals;
  const total = data?.total ?? initialTotal;

  async function runBulk(action: "reassign" | "advance" | "delete") {
    if (selectedIds.length === 0) return;
    setBulkLoading(true);
    const res = await apiFetch<{ results: { id: string; ok: boolean; reason?: string }[] }>(
      "/api/deals/bulk",
      {
        method: "POST",
        body: JSON.stringify({
          action,
          dealIds: selectedIds,
          ...(action === "reassign" ? { newOwnerId: bulkOwnerId } : {}),
          ...(action === "delete" ? {} : {}),
        }),
      }
    );
    setBulkLoading(false);
    if (!res.ok) {
      setToast({ message: res.error, type: "error" });
      return;
    }
    setBulkResults(res.data.results);
    setSelectedIds([]);
    refetch();
    invalidateQueries("/api/alerts");
  }

  async function handleCreateDeal(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) {
      setToast({ message: "Title is required", type: "error" });
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(newValue.trim()) || Number(newValue) <= 0) {
      setToast({ message: "Value must be a positive decimal (max 2 places)", type: "error" });
      return;
    }
    if (!newCloseDate) {
      setToast({ message: "Close date is required", type: "error" });
      return;
    }
    setCreating(true);
    const res = await apiFetch("/api/deals", {
      method: "POST",
      body: JSON.stringify({
        title: newTitle.trim(),
        companyId: newCompanyId,
        value: newValue.trim(),
        expectedCloseDate: newCloseDate,
      }),
    });
    setCreating(false);
    if (!res.ok) {
      setToast({ message: res.error, type: "error" });
      return;
    }
    setNewDealOpen(false);
    setNewTitle("");
    setNewValue("");
    setNewCloseDate("");
    setToast({ message: "Deal created", type: "success" });
    refetch();
    invalidateQueries("/api/alerts");
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setNewDealOpen(true)}>New deal</Button>
      </div>

      <Card className="p-3">
        <div className="flex flex-wrap gap-2">
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search title or company..."
            className="flex-1 min-w-48"
          />
          <Select
            options={companies.map((c) => ({ value: c.id, label: c.name }))}
            value={companyId}
            onChange={(e) => {
              setCompanyId(e.target.value);
              setPage(1);
            }}
            placeholder="All companies"
          >
          </Select>
          <Select
            options={Object.values(DealStage).map((s) => ({ value: s, label: s }))}
            value={stage}
            onChange={(e) => {
              setStage(e.target.value);
              setPage(1);
            }}
            placeholder="All stages"
          >
          </Select>
          {isManager && (
            <Select
              options={users.map((u) => ({ value: u.id, label: u.name }))}
              value={ownerId}
              onChange={(e) => {
                setOwnerId(e.target.value);
                setPage(1);
              }}
              placeholder="All owners"
            >
          </Select>
          )}
          <Select
            options={[{ value: "updatedAt", label: "Updated" }, { value: "value", label: "Value" }, { value: "expectedCloseDate", label: "Close Date" }]}
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
          >
          </Select>
          <Select
            options={[{ value: "desc", label: "Desc" }, { value: "asc", label: "Asc" }]}
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value);
              setPage(1);
            }}
          >
          </Select>
        </div>
      </Card>

      {isManager && selectedIds.length > 0 && (
        <Card className="p-3 flex flex-wrap items-center justify-between gap-3 bg-indigo-50/50 border-indigo-200">
          <span className="text-sm font-medium text-indigo-900">
            {selectedIds.length} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              options={users.map((u) => ({ value: u.id, label: u.name }))}
              value={bulkOwnerId}
              onChange={(e) => setBulkOwnerId(e.target.value)}
              placeholder="All owners"
            >
            </Select>
            <Button variant="secondary" loading={bulkLoading} onClick={() => runBulk("reassign")}>
              Reassign to
            </Button>
            <Button loading={bulkLoading} onClick={() => runBulk("advance")}>
              Advance stage
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (window.confirm(`Delete ${selectedIds.length} selected deals?`)) {
                  runBulk("delete");
                }
              }}
            >
              Delete
            </Button>
          </div>
        </Card>
      )}

      {isManager && (
        <Card className="p-3 flex flex-wrap items-center justify-between gap-3 bg-indigo-50/50 border-indigo-200">
          <span className="text-xs font-medium text-indigo-600">Bulk delete</span>
          <Button
            variant="outline"
            onClick={() => setSelectedIds((prev) => [...prev, ...deals.map((d) => d.id)])}
          >
            Select all for bulk delete
          </Button>
        </Card>
      )}

      <Card className={loading ? "opacity-70 transition-opacity" : ""}>
        {deals.length === 0 ? (
          <EmptyState message="No deals match your filters." />
        ) : (
          <Table
            headers={[
              ...(isManager ? [""] : []),
              "Title",
              "Company",
              "Stage",
              "Owner",
              "Value",
              "Close Date",
              "Updated",
            ]}
          >
            {deals.map((d) => {
              const isOpen = d.stage !== "won" && d.stage !== "lost";
              const isPastDue =
                isOpen && d.expectedCloseDate !== null && d.expectedCloseDate.slice(0, 10) < todayStr;
              return (
                <tr key={d.id} className="hover:bg-slate-50/70">
                  {isManager && (
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(d.id)}
                        onChange={(e) =>
                          setSelectedIds((prev) =>
                            e.target.checked
                              ? [...prev, d.id]
                              : prev.filter((id) => id !== d.id)
                          )
                        }
                      />
                    </td>
                  )}
                  <td className="px-4 py-3 font-medium">
                    <Link
                      href={`/deals/${d.id}`}
                      className="text-slate-900 hover:text-indigo-600 hover:underline"
                    >
                      {d.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{d.company.name}</td>
                  <td className="px-4 py-3">
                    <StageBadge stage={d.stage} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">{d.owner.name}</td>
                  <td className="px-4 py-3 font-mono font-medium">
                    {formatMoney(d.value)}
                  </td>
                  <td
                    className={`px-4 py-3 ${
                      isPastDue ? "text-red-600 font-medium" : "text-slate-600"
                    }`}
                  >
                    {d.expectedCloseDate ? d.expectedCloseDate.slice(0, 10) : "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-500">{d.updatedAt.slice(0, 10)}</td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>

      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>
          Showing {start}-{end} of {total}
        </span>
        <div className="flex items-center gap-2">
          <span>
            Page {page} of {totalPages}
          </span>
          <Button
            variant="secondary"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1.5"
          >
            Prev
          </Button>
          <Button
            variant="secondary"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1.5"
          >
            Next
          </Button>
        </div>
      </div>

      <Modal
        open={Boolean(bulkResults)}
        title="Bulk Action Results"
        onClose={() => setBulkResults(null)}
      >
        <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 text-sm">
          {bulkResults?.map((r) => (
            <div key={r.id} className="py-2 flex justify-between gap-2">
              <span className="font-mono text-xs text-slate-600">{r.id}</span>
              <span className={r.ok ? "text-emerald-700" : "text-red-600"}>
                {r.ok ? "Success" : r.reason ?? "Rejected"}
              </span>
            </div>
          ))}
        </div>
        <div className="flex justify-end">
          <Button onClick={() => setBulkResults(null)}>Close</Button>
        </div>
      </Modal>

      <Modal open={newDealOpen} title="New Deal" onClose={() => setNewDealOpen(false)}>
        <form onSubmit={handleCreateDeal} className="space-y-3">
          <Input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Deal title"
            required
          />
          <Select
            options={companies.map((c) => ({ value: c.id, label: c.name }))}
            value={newCompanyId}
            onChange={(e) => setNewCompanyId(e.target.value)}
            className="w-full"
          >
          </Select>
          <Input
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            placeholder="Value (e.g. 12500.00)"
            required
          />
          <Input
            type="date"
            value={newCloseDate}
            onChange={(e) => setNewCloseDate(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setNewDealOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={creating}>
              Create
            </Button>
          </div>
        </form>
      </Modal>

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}
