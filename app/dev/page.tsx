// @/app/dev/pages.tsx
"use client";

import { useState, useMemo } from "react";
import {
  devPages,
  devApiRoutes,
  devPageGroups,
  devPageRoles,
  devPageStatuses,
  devPageStats,
  filterDevPages,
  type DevPageRole,
  type DevPageStatus,
  type DevPageGroup,
} from "./devPage";

export default function DevPagesPage() {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<DevPageRole | "">("");
  const [group, setGroup] = useState<DevPageGroup | "">("");
  const [status, setStatus] = useState<DevPageStatus | "">("");
  const [tab, setTab] = useState<"pages" | "api">("pages");

  const filtered = useMemo(() => {
    if (tab === "pages") {
      return filterDevPages({
        role: role || undefined,
        group: group || undefined,
        status: status || undefined,
        query,
      });
    }
    return devApiRoutes.filter((p) => {
      if (status && p.status !== status) return false;
      if (query) {
        const q = query.toLowerCase().trim();
        const haystack = [p.path, p.label, p.description, ...(p.tags ?? [])]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [tab, role, group, status, query]);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Inventaire des pages</h1>
          <p className="text-base text-gray-500 mt-1">
            {devPageStats.total} pages · {devPageStats.totalApi} routes API
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="bg-white rounded-lg border p-3">
            <div className="text-3xl font-bold text-gray-900">{devPageStats.total}</div>
            <div className="text-sm text-gray-500">Pages</div>
          </div>
          <div className="bg-white rounded-lg border p-3">
            <div className="text-3xl font-bold text-gray-900">{devPageStats.totalApi}</div>
            <div className="text-sm text-gray-500">API</div>
          </div>
          <div className="bg-white rounded-lg border p-3">
            <div className="text-3xl font-bold text-green-700">{devPageStats.byStatus.done}</div>
            <div className="text-sm text-gray-500">Terminées</div>
          </div>
          <div className="bg-white rounded-lg border p-3">
            <div className="text-3xl font-bold text-yellow-700">{devPageStats.byStatus.wip}</div>
            <div className="text-sm text-gray-500">En cours</div>
          </div>
          <div className="bg-white rounded-lg border p-3">
            <div className="text-3xl font-bold text-gray-700">{devPageStats.byStatus.todo}</div>
            <div className="text-sm text-gray-500">À faire</div>
          </div>
        </div>

        <div className="flex gap-2 border-b">
          <button
            onClick={() => setTab("pages")}
            className={`px-4 py-2 text-base font-medium border-b-2 -mb-px ${
              tab === "pages"
                ? "border-gray-900 text-gray-900"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Pages ({devPages.length})
          </button>
          <button
            onClick={() => setTab("api")}
            className={`px-4 py-2 text-base font-medium border-b-2 -mb-px ${
              tab === "api"
                ? "border-gray-900 text-gray-900"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Routes API ({devApiRoutes.length})
          </button>
        </div>

        <div className="bg-white rounded-lg border p-4 flex flex-col md:flex-row gap-3">
          <input
            type="text"
            placeholder="Rechercher (chemin, label, tag, action…)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 border rounded-md px-3 py-2 text-base"
          />
          {tab === "pages" && (
            <>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as DevPageRole | "")}
                className="border rounded-md px-3 py-2 text-base bg-white"
              >
                <option value="">Tous les rôles</option>
                {devPageRoles.map((r) => (
                  <option key={r.id} value={r.id}>{r.label}</option>
                ))}
              </select>
              <select
                value={group}
                onChange={(e) => setGroup(e.target.value as DevPageGroup | "")}
                className="border rounded-md px-3 py-2 text-base bg-white"
              >
                <option value="">Tous les groupes</option>
                {devPageGroups.map((g) => (
                  <option key={g.id} value={g.id}>{g.label}</option>
                ))}
              </select>
            </>
          )}
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as DevPageStatus | "")}
            className="border rounded-md px-3 py-2 text-base bg-white"
          >
            <option value="">Tous les statuts</option>
            {devPageStatuses.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>

        <div className="bg-white rounded-lg border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-base">
              <thead className="bg-gray-50 border-b text-left">
                <tr>
                  <th className="px-4 py-3 font-medium text-gray-500">Chemin</th>
                  <th className="px-4 py-3 font-medium text-gray-500">Label</th>
                  <th className="px-4 py-3 font-medium text-gray-500">Rôle</th>
                  <th className="px-4 py-3 font-medium text-gray-500">Groupe</th>
                  <th className="px-4 py-3 font-medium text-gray-500">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                      Aucun résultat
                    </td>
                  </tr>
                )}
                {filtered.map((p) => (
                  <tr key={p.path} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-sm text-gray-600 max-w-xs truncate">
                      {p.path}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{p.label}</div>
                      <div className="text-sm text-gray-500 mt-0.5">{p.description}</div>
                    </td>
                    <td className="px-4 py-3 text-sm">{p.role}</td>
                    <td className="px-4 py-3 text-sm">{p.group}</td>
                    <td className="px-4 py-3 text-sm">{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}