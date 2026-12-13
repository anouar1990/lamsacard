"use client";

import React, { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";

export interface CustomerRow {
  id: string;
  full_name: string;
  phone_e164: string;
  total_visits: number;
  total_spent_mad: number;
  last_visit_at: string;
  created_at: string;
  marketing_opt_in: boolean;
}

export function CustomersTableClient({ customers }: { customers: CustomerRow[] }) {
  const [query, setQuery] = useState("");
  const [segment, setSegment] = useState<"all" | "returning" | "opted_in">("all");

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      if (segment === "returning" && c.total_visits < 2) return false;
      if (segment === "opted_in" && !c.marketing_opt_in) return false;
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return (
        c.full_name.toLowerCase().includes(q) ||
        c.phone_e164.toLowerCase().includes(q)
      );
    });
  }, [customers, query, segment]);

  function handleExportCsv() {
    const header = ["Full Name", "Phone", "Total Visits", "Total Spent MAD", "Marketing Opt-In", "Last Visit"];
    const rows = filtered.map((c) => [
      `"${c.full_name.replace(/"/g, '""')}"`,
      c.phone_e164,
      String(c.total_visits),
      String(c.total_spent_mad),
      c.marketing_opt_in ? "yes" : "no",
      c.last_visit_at,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lamsacard-customers.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="قلب بالاسم أو رقم الهاتف..."
            className="min-h-10 w-full rounded-full border border-line bg-surface pe-4 ps-10 text-xs text-navy focus:border-orange"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: "الكل" },
              { id: "returning", label: "العائدون (+2)" },
              { id: "opted_in", label: "موافقون للتسويق" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSegment(tab.id)}
              className={`min-h-9 cursor-pointer rounded-full px-3.5 text-xs font-bold ${
                segment === tab.id ? "bg-navy text-white" : "border border-line bg-surface text-muted"
              }`}
            >
              {tab.label}
            </button>
          ))}

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-orange px-4 text-xs font-bold text-white hover:bg-orange-hover"
          >
            <Download className="h-3.5 w-3.5" />
            <span>تصدير CSV</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-line bg-surface">
        <table className="w-full min-w-[640px] text-start text-sm">
          <thead className="border-b border-line bg-canvas text-xs text-muted">
            <tr>
              <th className="px-4 py-3 text-start font-semibold">الزبون</th>
              <th className="px-4 py-3 text-start font-semibold">الهاتف</th>
              <th className="px-4 py-3 text-start font-semibold">الزيارات</th>
              <th className="px-4 py-3 text-start font-semibold">المصاريف (MAD)</th>
              <th className="px-4 py-3 text-start font-semibold">موافقة WhatsApp</th>
              <th className="px-4 py-3 text-start font-semibold">آخر زيارة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted">
                  لا يوجد زبناء مطابقون للبحث حالياً.
                </td>
              </tr>
            ) : (
              filtered.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3.5 font-bold text-navy">{c.full_name}</td>
                  <td className="font-num px-4 py-3.5 text-muted">{c.phone_e164}</td>
                  <td className="font-num px-4 py-3.5 font-bold text-navy">{c.total_visits}</td>
                  <td className="font-num px-4 py-3.5 text-navy">{Number(c.total_spent_mad).toFixed(2)}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        c.marketing_opt_in
                          ? "bg-success/10 text-success"
                          : "bg-canvas text-muted"
                      }`}
                    >
                      {c.marketing_opt_in ? "موافق" : "غير موافق"}
                    </span>
                  </td>
                  <td className="font-num px-4 py-3.5 text-muted">
                    {new Date(c.last_visit_at).toLocaleDateString("fr-MA")}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
