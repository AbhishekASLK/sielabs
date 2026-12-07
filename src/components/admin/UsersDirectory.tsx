"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { ProgramDefinition } from "@/lib/programsData";

export interface DirectoryUser {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: string;
  enrolledPrograms: { programId: string; programName: string; enrolledAt?: string }[];
  createdAt: string;
}

export type UserView = "all" | "enrolled" | "unenrolled";

interface Props {
  users: DirectoryUser[];
  programs: ProgramDefinition[];
  /** { [programId]: completed module ids } (cohort-level progress) */
  progress: Record<string, string[]>;
  loading?: boolean;
  view: UserView;
  onViewChange: (v: UserView) => void;
  onRefresh: () => void;
  /** Opens the enroll dialog, optionally pre-filled with a user (email) */
  onEnroll: (email?: string) => void;
  onEnrollMany: (emails: string[], programId: string) => Promise<void>;
  onUnenroll: (email: string, programId: string, programName: string) => void;
  onToast: (message: string, type?: "success" | "error") => void;
}

type SortKey = "name" | "email" | "status" | "programs" | "createdAt";

const AVATAR_COLORS = ["#9A7B1A", "#2563EB", "#0D9488", "#7C3AED", "#DB2777", "#EA580C", "#4F46E5"];
const avatarColor = (s: string) => AVATAR_COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length];
const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() || "").join("") || "?";
const fmtDate = (v?: string) => {
  if (!v) return "—";
  const d = new Date(v);
  return isNaN(d.getTime()) ? "—" : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const programLabel = (ep: DirectoryUser["enrolledPrograms"][number], programs: ProgramDefinition[]) =>
  ep.programName || programs.find((p) => p.id === ep.programId)?.title || ep.programId;

const csvCell = (v: string) => `"${String(v ?? "").replace(/"/g, '""')}"`;
/** Downloads users as CSV (used by the toolbar and the page header Export button). */
export function exportUsersCsv(users: DirectoryUser[], programs: ProgramDefinition[], fileName = "sielabs-users.csv") {
  const rows = [["Name", "Email", "Mobile", "Status", "Programs", "Joined"]];
  users.forEach((u) =>
    rows.push([
      u.name,
      u.email,
      u.mobile || "",
      (u.enrolledPrograms || []).length ? "Enrolled" : "Not enrolled",
      (u.enrolledPrograms || []).map((ep) => programLabel(ep, programs)).join("; "),
      fmtDate(u.createdAt),
    ])
  );
  const blob = new Blob(["﻿" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* ── icons ── */
const P = {
  search: <><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></>,
  refresh: <><path d="M21 12a9 9 0 1 1-2.64-6.36" /><polyline points="21 3 21 9 15 9" /></>,
  download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></>,
  more: <><circle cx="12" cy="5" r="1.4" /><circle cx="12" cy="12" r="1.4" /><circle cx="12" cy="19" r="1.4" /></>,
  close: <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  userPlus: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" /></>,
  mail: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></>,
  copy: <><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
  eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" /><circle cx="12" cy="12" r="3" /></>,
  chat: <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.2A8.4 8.4 0 1 1 21 11.5Z" />,
  chevL: <polyline points="15 18 9 12 15 6" />,
  chevR: <polyline points="9 18 15 12 9 6" />,
  up: <polyline points="18 15 12 9 6 15" />,
  down: <polyline points="6 9 12 15 18 9" />,
};
const I = ({ d, s = 16 }: { d: React.ReactNode; s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

export default function UsersDirectory(props: Props) {
  const { users, programs, progress, loading, view, onViewChange, onRefresh, onEnroll, onEnrollMany, onUnenroll, onToast } = props;

  const [query, setQuery] = useState("");
  const [programFilter, setProgramFilter] = useState("all");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "createdAt", dir: -1 });
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [selected, setSelected] = useState<string[]>([]);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [bulkMenu, setBulkMenu] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // close menus on outside click / Escape
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-ud-menu]")) {
        setMenuFor(null);
        setBulkMenu(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuFor(null);
        setBulkMenu(false);
        setOpenId(null);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const counts = useMemo(() => {
    const enrolled = users.filter((u) => (u.enrolledPrograms || []).length > 0).length;
    return { all: users.length, enrolled, unenrolled: users.length - enrolled };
  }, [users]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = users.filter((u) => {
      const n = (u.enrolledPrograms || []).length;
      if (view === "enrolled" && n === 0) return false;
      if (view === "unenrolled" && n > 0) return false;
      if (programFilter !== "all" && !(u.enrolledPrograms || []).some((ep) => ep.programId === programFilter)) return false;
      if (!q) return true;
      return [u.name, u.email, u.mobile].some((v) => (v || "").toLowerCase().includes(q));
    });
    const val = (u: DirectoryUser): string | number => {
      switch (sort.key) {
        case "name": return u.name.toLowerCase();
        case "email": return u.email.toLowerCase();
        case "status": return (u.enrolledPrograms || []).length ? 1 : 0;
        case "programs": return (u.enrolledPrograms || []).length;
        case "createdAt": return new Date(u.createdAt).getTime() || 0;
      }
    };
    return [...list].sort((a, b) => (val(a) > val(b) ? 1 : val(a) < val(b) ? -1 : 0) * sort.dir);
  }, [users, view, programFilter, query, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = filtered.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const visibleIds = pageRows.map((u) => u.id);
  const allOnPage = visibleIds.length > 0 && visibleIds.every((id) => selected.includes(id));
  const someOnPage = visibleIds.some((id) => selected.includes(id));
  const selectedUsers = users.filter((u) => selected.includes(u.id));
  const openUser = users.find((u) => u.id === openId) || null;
  const filtersActive = query.trim() !== "" || programFilter !== "all" || view !== "all";

  const resetPaging = () => setPage(0);
  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: key === "createdAt" ? -1 : 1 }));
  const toggleRow = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const togglePage = () =>
    setSelected((s) => (allOnPage ? s.filter((id) => !visibleIds.includes(id)) : [...new Set([...s, ...visibleIds])]));
  const copy = async (text: string, label = "Copied") => {
    try {
      await navigator.clipboard.writeText(text);
      onToast(label);
    } catch {
      onToast("Could not copy to clipboard", "error");
    }
  };
  const clearFilters = () => {
    setQuery("");
    setProgramFilter("all");
    onViewChange("all");
    resetPaging();
  };

  const sortLabel: Record<SortKey, string> = { name: "Name", email: "Email", status: "Status", programs: "Programs", createdAt: "Joined" };

  const th = (k: SortKey, children: React.ReactNode, className?: string) => (
    <th className={className} aria-sort={sort.key === k ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
      <button type="button" className={`ud-th ${sort.key === k ? "is-sorted" : ""}`} onClick={() => toggleSort(k)}>
        {children}
        <span className="ud-sort"><I d={sort.key === k && sort.dir === 1 ? P.up : P.down} s={12} /></span>
      </button>
    </th>
  );

  return (
    <div className="ud" ref={rootRef}>
      <style>{CSS}</style>

      <section className="ud-card">
        {/* List view header */}
        <div className="ud-head">
          <div className="ud-head-title">
            <span className="ud-objicon"><I d={P.users} s={18} /></span>
            <div>
              <div className="ud-eyebrow">Users</div>
              <div className="ud-views" role="tablist" aria-label="List views">
                {([
                  ["all", "All users"],
                  ["enrolled", "Enrolled"],
                  ["unenrolled", "Not enrolled"],
                ] as [UserView, string][]).map(([v, label]) => (
                  <button
                    key={v}
                    type="button"
                    role="tab"
                    aria-selected={view === v}
                    className={`ud-view ${view === v ? "is-active" : ""}`}
                    onClick={() => { onViewChange(v); resetPaging(); }}
                  >
                    {label} <span className="ud-count">{counts[v]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="ud-tools">
            <label className="ud-search">
              <I d={P.search} s={14} />
              <input
                type="search"
                value={query}
                onChange={(e) => { setQuery(e.target.value); resetPaging(); }}
                placeholder="Search name, email or mobile"
                aria-label="Search users"
              />
            </label>
            <select
              className="ud-select"
              value={programFilter}
              onChange={(e) => { setProgramFilter(e.target.value); resetPaging(); }}
              aria-label="Filter by program"
            >
              <option value="all">All programs</option>
              {programs.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
            <button type="button" className="ud-iconbtn" onClick={onRefresh} title="Refresh" aria-label="Refresh list">
              <I d={P.refresh} s={15} />
            </button>
            <button type="button" className="ud-iconbtn" onClick={() => exportUsersCsv(filtered, programs)} title="Export this list as CSV" aria-label="Export this list as CSV">
              <I d={P.download} s={15} />
            </button>
          </div>
        </div>

        {/* Meta line / bulk action bar */}
        {selected.length > 0 ? (
          <div className="ud-bulk" role="region" aria-label="Bulk actions">
            <span className="ud-bulk-count">{selected.length} selected</span>
            <div className="ud-rel" data-ud-menu>
              <button type="button" className="ud-btn ud-btn-dark" disabled={bulkBusy} onClick={() => setBulkMenu((v) => !v)}>
                <I d={P.userPlus} s={14} /> {bulkBusy ? "Enrolling…" : "Enroll in program"}
              </button>
              {bulkMenu && (
                <div className="ud-menu ud-menu-left" role="menu">
                  {programs.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      role="menuitem"
                      onClick={async () => {
                        setBulkMenu(false);
                        setBulkBusy(true);
                        await onEnrollMany(selectedUsers.map((u) => u.email), p.id);
                        setBulkBusy(false);
                        setSelected([]);
                      }}
                    >
                      {p.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button type="button" className="ud-btn" onClick={() => exportUsersCsv(selectedUsers, programs, "sielabs-users-selected.csv")}>
              <I d={P.download} s={14} /> Export
            </button>
            <button type="button" className="ud-btn" onClick={() => copy(selectedUsers.map((u) => u.email).join(", "), "Emails copied")}>
              <I d={P.copy} s={14} /> Copy emails
            </button>
            <button type="button" className="ud-linkbtn" onClick={() => setSelected([])}>Clear selection</button>
          </div>
        ) : (
          <div className="ud-meta">
            <span>
              {filtered.length} {filtered.length === 1 ? "item" : "items"} · Sorted by {sortLabel[sort.key]}
              {filtersActive && " · Filtered"}
            </span>
            {filtersActive && <button type="button" className="ud-linkbtn" onClick={clearFilters}>Clear filters</button>}
          </div>
        )}

        {/* Table */}
        <div className="ud-scroll">
          <table className="ud-table">
            <thead>
              <tr>
                <th className="ud-col-check">
                  <input
                    type="checkbox"
                    aria-label="Select all on this page"
                    checked={allOnPage}
                    ref={(el) => { if (el) el.indeterminate = !allOnPage && someOnPage; }}
                    onChange={togglePage}
                  />
                </th>
                {th("name", "Name")}
                {th("email", "Email", "ud-hide-sm")}
                <th className="ud-hide-md"><span className="ud-th ud-th-static">Mobile</span></th>
                {th("status", "Status")}
                {th("programs", "Programs", "ud-hide-md")}
                {th("createdAt", "Joined", "ud-hide-md")}
                <th className="ud-col-actions"><span className="ud-sr">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {loading && users.length === 0 &&
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={`sk${i}`} className="ud-skel-row">
                    <td colSpan={8}><span className="ud-skel" style={{ width: `${55 + ((i * 13) % 35)}%` }} /></td>
                  </tr>
                ))}

              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={8}>
                    <div className="ud-empty">
                      <span className="ud-empty-icon"><I d={P.search} s={20} /></span>
                      <strong>{users.length === 0 ? "No users yet" : "No users match these filters"}</strong>
                      <span>{users.length === 0 ? "People who sign up on the website appear here." : "Try a different search or clear the filters."}</span>
                      {users.length > 0 && <button type="button" className="ud-btn" onClick={clearFilters}>Clear filters</button>}
                    </div>
                  </td>
                </tr>
              )}

              {pageRows.map((u) => {
                const eps = u.enrolledPrograms || [];
                const isSel = selected.includes(u.id);
                return (
                  <tr key={u.id} className={isSel ? "is-selected" : ""} onClick={() => setOpenId(u.id)}>
                    <td className="ud-col-check" onClick={(e) => e.stopPropagation()}>
                      <input type="checkbox" aria-label={`Select ${u.name}`} checked={isSel} onChange={() => toggleRow(u.id)} />
                    </td>
                    <td>
                      <div className="ud-namecell">
                        <span className="ud-avatar" style={{ background: avatarColor(u.name) }}>{initials(u.name)}</span>
                        <div className="ud-min0">
                          <button type="button" className="ud-namelink" onClick={(e) => { e.stopPropagation(); setOpenId(u.id); }}>
                            {u.name}
                          </button>
                          <div className="ud-sub ud-show-sm">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="ud-hide-sm">
                      <span className={isEmail(u.email) ? "ud-text" : "ud-text ud-warn"} title={isEmail(u.email) ? undefined : "Not a valid email: this user can't reset their password"}>
                        {u.email}
                      </span>
                    </td>
                    <td className="ud-hide-md ud-text ud-nowrap">{u.mobile || <span className="ud-dim">—</span>}</td>
                    <td>
                      {eps.length > 0
                        ? <span className="ud-badge ud-badge-green"><i />Enrolled</span>
                        : <span className="ud-badge ud-badge-grey"><i />Not enrolled</span>}
                    </td>
                    <td className="ud-hide-md">
                      {eps.length === 0 ? (
                        <span className="ud-dim">—</span>
                      ) : (
                        <div className="ud-chips">
                          {eps.slice(0, 2).map((ep) => <span key={ep.programId} className="ud-chip">{programLabel(ep, programs)}</span>)}
                          {eps.length > 2 && <span className="ud-chip ud-chip-more">+{eps.length - 2}</span>}
                        </div>
                      )}
                    </td>
                    <td className="ud-hide-md ud-text ud-nowrap">{fmtDate(u.createdAt)}</td>
                    <td className="ud-col-actions" onClick={(e) => e.stopPropagation()}>
                      <div className="ud-rel" data-ud-menu>
                        <button
                          type="button"
                          className="ud-iconbtn ud-iconbtn-ghost"
                          aria-label={`Actions for ${u.name}`}
                          aria-haspopup="menu"
                          aria-expanded={menuFor === u.id}
                          onClick={() => setMenuFor((m) => (m === u.id ? null : u.id))}
                        >
                          <I d={P.more} s={16} />
                        </button>
                        {menuFor === u.id && (
                          <div className="ud-menu" role="menu">
                            <button type="button" role="menuitem" onClick={() => { setMenuFor(null); setOpenId(u.id); }}><I d={P.eye} s={14} /> View details</button>
                            <button type="button" role="menuitem" onClick={() => { setMenuFor(null); onEnroll(u.email); }}><I d={P.userPlus} s={14} /> Enroll in program</button>
                            <button type="button" role="menuitem" onClick={() => { setMenuFor(null); copy(u.email, "Email copied"); }}><I d={P.copy} s={14} /> Copy email</button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="ud-foot">
            <label className="ud-pagesize">
              Rows per page
              <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); resetPaging(); }}>
                {[10, 25, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <div className="ud-pager">
              <span>{safePage * pageSize + 1}–{Math.min(filtered.length, (safePage + 1) * pageSize)} of {filtered.length}</span>
              <button type="button" className="ud-iconbtn" disabled={safePage === 0} onClick={() => setPage(safePage - 1)} aria-label="Previous page"><I d={P.chevL} s={15} /></button>
              <button type="button" className="ud-iconbtn" disabled={safePage >= pageCount - 1} onClick={() => setPage(safePage + 1)} aria-label="Next page"><I d={P.chevR} s={15} /></button>
            </div>
          </div>
        )}
      </section>

      {/* Record detail side panel */}
      {openUser && (
        <>
          <div className="ud-scrim" onClick={() => setOpenId(null)} />
          <aside className="ud-drawer" role="dialog" aria-modal="true" aria-label={`${openUser.name} details`}>
            <header className="ud-drawer-head">
              <span className="ud-avatar ud-avatar-lg" style={{ background: avatarColor(openUser.name) }}>{initials(openUser.name)}</span>
              <div className="ud-min0">
                <div className="ud-eyebrow">User</div>
                <h2>{openUser.name}</h2>
                {(openUser.enrolledPrograms || []).length > 0
                  ? <span className="ud-badge ud-badge-green"><i />Enrolled in {openUser.enrolledPrograms.length}</span>
                  : <span className="ud-badge ud-badge-grey"><i />Not enrolled</span>}
              </div>
              <button type="button" className="ud-iconbtn ud-iconbtn-ghost ud-drawer-close" onClick={() => setOpenId(null)} aria-label="Close">
                <I d={P.close} s={16} />
              </button>
            </header>

            <div className="ud-drawer-actions">
              <button type="button" className="ud-btn ud-btn-dark" onClick={() => onEnroll(openUser.email)}><I d={P.userPlus} s={14} /> Enroll</button>
              {isEmail(openUser.email) && <a className="ud-btn" href={`mailto:${openUser.email}`}><I d={P.mail} s={14} /> Email</a>}
              {openUser.mobile && (
                <a className="ud-btn" href={`https://wa.me/${openUser.mobile.replace(/[^0-9]/g, "")}`} target="_blank" rel="noopener noreferrer">
                  <I d={P.chat} s={14} /> WhatsApp
                </a>
              )}
              <button type="button" className="ud-btn" onClick={() => copy(openUser.email, "Email copied")}><I d={P.copy} s={14} /> Copy email</button>
            </div>

            <div className="ud-drawer-body">
              <section>
                <h3>Details</h3>
                <dl className="ud-dl">
                  <dt>Email</dt>
                  <dd>
                    {openUser.email}
                    {!isEmail(openUser.email) && <div className="ud-note">This is a username, not an email address. The user can&apos;t reset their password until they add an email in their profile.</div>}
                  </dd>
                  <dt>Mobile</dt><dd>{openUser.mobile || <span className="ud-dim">Not provided</span>}</dd>
                  <dt>Joined</dt><dd>{fmtDate(openUser.createdAt)}</dd>
                  <dt>Account ID</dt><dd><code>{openUser.id}</code></dd>
                </dl>
              </section>

              <section>
                <h3>Enrollments <span className="ud-count">{(openUser.enrolledPrograms || []).length}</span></h3>
                {(openUser.enrolledPrograms || []).length === 0 ? (
                  <div className="ud-empty ud-empty-sm">
                    <span>Not enrolled in any program yet.</span>
                    <button type="button" className="ud-btn" onClick={() => onEnroll(openUser.email)}>Enroll in a program</button>
                  </div>
                ) : (
                  <ul className="ud-enrolls">
                    {openUser.enrolledPrograms.map((ep) => {
                      const prog = programs.find((p) => p.id === ep.programId);
                      const total = prog?.modules.length || 0;
                      const done = (progress[ep.programId] || []).length;
                      const pct = total ? Math.round((done / total) * 100) : 0;
                      const label = programLabel(ep, programs);
                      return (
                        <li key={ep.programId}>
                          <div className="ud-enroll-top">
                            <div className="ud-min0">
                              <div className="ud-enroll-title">{label}</div>
                              <div className="ud-sub">Enrolled {fmtDate(ep.enrolledAt)}</div>
                            </div>
                            <button type="button" className="ud-linkbtn ud-danger" onClick={() => onUnenroll(openUser.email, ep.programId, label)}>Unenroll</button>
                          </div>
                          <div className="ud-progress">
                            <div className="ud-bar"><span style={{ width: `${pct}%` }} /></div>
                            <span>{done}/{total} modules</span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}

const CSS = `
.ud { padding-top: 24px; color: #0F172A; }
.ud-card { background: #fff; border: 1px solid #E2E8F0; border-radius: 12px; box-shadow: 0 1px 2px rgba(15,23,42,.04); overflow: hidden; }
.ud-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; padding: 16px 20px 0; }
.ud-head-title { display: flex; align-items: flex-start; gap: 12px; min-width: 0; }
.ud-objicon { width: 36px; height: 36px; border-radius: 9px; background: #0F172A; color: #fff; display: grid; place-items: center; flex-shrink: 0; margin-top: 2px; }
.ud-eyebrow { font-size: 11.5px; font-weight: 600; color: #64748B; text-transform: uppercase; letter-spacing: .05em; }
.ud-views { display: flex; gap: 2px; margin-top: 4px; overflow-x: auto; }
.ud-view { position: relative; display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px 12px; border: 0; background: none; font: inherit; font-size: 14px; font-weight: 600; color: #64748B; cursor: pointer; white-space: nowrap; }
.ud-view:hover { color: #0F172A; }
.ud-view.is-active { color: #0F172A; }
.ud-view.is-active::after { content: ""; position: absolute; left: 10px; right: 10px; bottom: 0; height: 2px; border-radius: 2px; background: #9A7B1A; }
.ud-count { display: inline-block; min-width: 20px; padding: 0 6px; border-radius: 999px; background: #F1F5F9; color: #475569; font-size: 11.5px; font-weight: 600; line-height: 18px; text-align: center; }
.ud-view.is-active .ud-count { background: rgba(154,123,26,.12); color: #7A6114; }
.ud-tools { display: flex; align-items: center; gap: 8px; padding-bottom: 12px; flex-wrap: wrap; }
.ud-search { display: flex; align-items: center; gap: 8px; height: 34px; padding: 0 10px; border: 1px solid #CBD5E1; border-radius: 8px; background: #fff; color: #94A3B8; width: 260px; transition: border-color .12s, box-shadow .12s; }
.ud-search:focus-within { border-color: #9A7B1A; box-shadow: 0 0 0 3px rgba(154,123,26,.15); }
.ud-search input { border: 0; outline: 0; flex: 1; min-width: 0; font: inherit; font-size: 13px; color: #0F172A; background: transparent; }
.ud-select { height: 34px; padding: 0 30px 0 10px; border: 1px solid #CBD5E1; border-radius: 8px; background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E") no-repeat right 10px center; appearance: none; font: inherit; font-size: 13px; color: #0F172A; cursor: pointer; }
.ud-select:focus { outline: 0; border-color: #9A7B1A; box-shadow: 0 0 0 3px rgba(154,123,26,.15); }
.ud-iconbtn { width: 34px; height: 34px; border-radius: 8px; border: 1px solid #CBD5E1; background: #fff; color: #475569; display: inline-grid; place-items: center; cursor: pointer; transition: background .12s, color .12s; }
.ud-iconbtn:hover:not(:disabled) { background: #F8FAFC; color: #0F172A; }
.ud-iconbtn:disabled { opacity: .4; cursor: not-allowed; }
.ud-iconbtn-ghost { border-color: transparent; background: transparent; width: 30px; height: 30px; }
.ud-iconbtn-ghost:hover:not(:disabled) { background: #F1F5F9; }

.ud-meta, .ud-bulk { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 6px 20px; border-top: 1px solid #E2E8F0; border-bottom: 1px solid #E2E8F0; font-size: 12.5px; color: #64748B; flex-wrap: wrap; }
.ud-bulk { background: #FBF8EE; color: #0F172A; }
.ud-bulk-count { font-weight: 700; margin-right: 4px; }
.ud-linkbtn { border: 0; background: none; padding: 0; font: inherit; font-size: 12.5px; font-weight: 600; color: #9A7B1A; cursor: pointer; }
.ud-linkbtn:hover { text-decoration: underline; }
.ud-danger { color: #DC2626; }
.ud-btn { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 12px; border-radius: 8px; border: 1px solid #CBD5E1; background: #fff; color: #0F172A; font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; text-decoration: none; white-space: nowrap; transition: background .12s; }
.ud-btn:hover:not(:disabled) { background: #F8FAFC; }
.ud-btn:disabled { opacity: .6; cursor: wait; }
.ud-btn-dark { background: #0F172A; border-color: #0F172A; color: #fff; }
.ud-btn-dark:hover:not(:disabled) { background: #1E293B; }

.ud-scroll { overflow-x: auto; }
.ud-table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 13px; }
.ud-table thead th { position: sticky; top: 0; z-index: 1; background: #F8FAFC; border-bottom: 1px solid #E2E8F0; padding: 0 12px; height: 38px; text-align: left; font-weight: 600; white-space: nowrap; }
.ud-th { display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; padding: 0; font: inherit; font-size: 11.5px; font-weight: 600; color: #64748B; text-transform: uppercase; letter-spacing: .04em; cursor: pointer; }
.ud-th:hover, .ud-th.is-sorted { color: #0F172A; }
.ud-th-static { cursor: default; }
.ud-sort { display: inline-flex; opacity: 0; transition: opacity .12s; }
.ud-th:hover .ud-sort { opacity: .5; }
.ud-th.is-sorted .ud-sort { opacity: 1; }
.ud-table tbody td { padding: 0 12px; height: 52px; border-bottom: 1px solid #F1F5F9; vertical-align: middle; }
.ud-table tbody tr:last-child td { border-bottom: 0; }
.ud-table tbody tr { cursor: pointer; transition: background .1s; }
.ud-table tbody tr:hover td { background: #FAFAF7; }
.ud-table tbody tr.is-selected td { background: #FBF8EE; }
.ud-table tbody tr.ud-skel-row { cursor: default; }
.ud-col-check { width: 44px; padding-left: 20px !important; padding-right: 0 !important; }
.ud-col-check input { width: 15px; height: 15px; accent-color: #9A7B1A; cursor: pointer; vertical-align: middle; }
.ud-col-actions { width: 52px; text-align: right; padding-right: 14px !important; }
.ud-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
.ud-namecell { display: flex; align-items: center; gap: 10px; min-width: 0; }
.ud-avatar { width: 30px; height: 30px; border-radius: 50%; color: #fff; display: grid; place-items: center; font-size: 11px; font-weight: 700; flex-shrink: 0; }
.ud-avatar-lg { width: 48px; height: 48px; font-size: 16px; }
.ud-min0 { min-width: 0; }
.ud-namelink { border: 0; background: none; padding: 0; font: inherit; font-size: 13.5px; font-weight: 600; color: #0F172A; cursor: pointer; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 260px; display: block; }
.ud-namelink:hover { color: #9A7B1A; text-decoration: underline; }
.ud-sub { font-size: 12px; color: #64748B; margin-top: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ud-text { color: #334155; }
.ud-warn { color: #B45309; border-bottom: 1px dashed #F59E0B; }
.ud-nowrap { white-space: nowrap; }
.ud-dim { color: #CBD5E1; }
.ud-badge { display: inline-flex; align-items: center; gap: 6px; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; border: 1px solid transparent; }
.ud-badge i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.ud-badge-green { background: #ECFDF5; color: #047857; border-color: #A7F3D0; }
.ud-badge-grey { background: #F8FAFC; color: #64748B; border-color: #E2E8F0; }
.ud-chips { display: flex; gap: 4px; flex-wrap: wrap; }
.ud-chip { font-size: 12px; font-weight: 500; color: #334155; background: #F1F5F9; border: 1px solid #E2E8F0; padding: 1px 8px; border-radius: 6px; white-space: nowrap; max-width: 220px; overflow: hidden; text-overflow: ellipsis; }
.ud-chip-more { color: #64748B; }

.ud-rel { position: relative; display: inline-block; }
.ud-menu { position: absolute; right: 0; top: calc(100% + 4px); z-index: 20; min-width: 200px; padding: 4px; background: #fff; border: 1px solid #E2E8F0; border-radius: 10px; box-shadow: 0 12px 32px rgba(15,23,42,.14); text-align: left; }
.ud-menu-left { left: 0; right: auto; }
.ud-menu button { display: flex; align-items: center; gap: 8px; width: 100%; padding: 8px 10px; border: 0; border-radius: 6px; background: none; font: inherit; font-size: 13px; color: #0F172A; cursor: pointer; text-align: left; white-space: nowrap; }
.ud-menu button:hover { background: #F1F5F9; }
.ud-menu button svg { color: #64748B; }

.ud-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 20px; border-top: 1px solid #E2E8F0; font-size: 12.5px; color: #64748B; flex-wrap: wrap; }
.ud-pagesize { display: inline-flex; align-items: center; gap: 8px; }
.ud-pagesize select { height: 30px; border: 1px solid #CBD5E1; border-radius: 6px; padding: 0 6px; font: inherit; font-size: 12.5px; background: #fff; }
.ud-pager { display: inline-flex; align-items: center; gap: 6px; }
.ud-pager span { margin-right: 6px; font-variant-numeric: tabular-nums; }
.ud-pager .ud-iconbtn { width: 30px; height: 30px; }

.ud-empty { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 48px 20px; text-align: center; font-size: 13px; color: #64748B; cursor: default; }
.ud-empty strong { color: #0F172A; font-size: 14px; }
.ud-empty .ud-btn { margin-top: 8px; }
.ud-empty-icon { width: 44px; height: 44px; border-radius: 50%; background: #F1F5F9; color: #94A3B8; display: grid; place-items: center; margin-bottom: 4px; }
.ud-empty-sm { padding: 18px; border: 1px dashed #CBD5E1; border-radius: 10px; }
.ud-skel { display: block; height: 12px; border-radius: 6px; background: linear-gradient(90deg,#F1F5F9,#E2E8F0,#F1F5F9); background-size: 200% 100%; animation: ud-sh 1.2s infinite; margin-left: 32px; }
@keyframes ud-sh { to { background-position: -200% 0; } }

.ud-scrim { position: fixed; inset: 0; background: rgba(15,23,42,.35); z-index: 98; animation: ud-fade .15s ease; }
.ud-drawer { position: fixed; top: 0; right: 0; bottom: 0; width: 440px; max-width: 100vw; background: #fff; z-index: 99; display: flex; flex-direction: column; box-shadow: -12px 0 40px rgba(15,23,42,.18); animation: ud-slide .2s cubic-bezier(.4,0,.2,1); }
@keyframes ud-fade { from { opacity: 0; } }
@keyframes ud-slide { from { transform: translateX(24px); opacity: 0; } }
.ud-drawer-head { position: relative; display: flex; align-items: center; gap: 14px; padding: 22px 24px 16px; border-bottom: 1px solid #F1F5F9; }
.ud-drawer-head h2 { margin: 2px 0 6px; font-size: 18px; font-weight: 700; line-height: 1.25; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ud-drawer-close { position: absolute; top: 14px; right: 14px; }
.ud-drawer-actions { display: flex; gap: 8px; flex-wrap: wrap; padding: 14px 24px; border-bottom: 1px solid #F1F5F9; }
.ud-drawer-body { flex: 1; overflow-y: auto; padding: 8px 24px 24px; }
.ud-drawer-body section { padding: 16px 0; border-bottom: 1px solid #F1F5F9; }
.ud-drawer-body section:last-child { border-bottom: 0; }
.ud-drawer-body h3 { display: flex; align-items: center; gap: 8px; margin: 0 0 12px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: .05em; color: #64748B; }
.ud-dl { display: grid; grid-template-columns: 110px 1fr; gap: 10px 12px; margin: 0; font-size: 13px; }
.ud-dl dt { color: #64748B; }
.ud-dl dd { margin: 0; color: #0F172A; overflow-wrap: anywhere; }
.ud-dl code { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 11.5px; background: #F1F5F9; padding: 2px 6px; border-radius: 4px; color: #475569; }
.ud-note { margin-top: 6px; padding: 8px 10px; border-radius: 8px; background: #FFFBEB; border: 1px solid #FDE68A; color: #92400E; font-size: 12px; line-height: 1.45; }
.ud-enrolls { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.ud-enrolls li { padding: 12px 14px; border: 1px solid #E2E8F0; border-radius: 10px; }
.ud-enroll-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.ud-enroll-title { font-size: 13.5px; font-weight: 600; }
.ud-progress { display: flex; align-items: center; gap: 10px; margin-top: 10px; font-size: 12px; color: #64748B; white-space: nowrap; }
.ud-bar { flex: 1; height: 6px; border-radius: 999px; background: #EEF2F6; overflow: hidden; }
.ud-bar span { display: block; height: 100%; background: #9A7B1A; border-radius: 999px; }

.ud-show-sm { display: none; }
@media (max-width: 1100px) { .ud-hide-md { display: none; } }
@media (max-width: 760px) {
  .ud { padding-top: 14px; }
  .ud-head { padding: 14px 14px 0; }
  .ud-tools { width: 100%; }
  .ud-search { flex: 1; width: auto; }
  .ud-select { flex: 1; min-width: 0; }
  .ud-meta, .ud-bulk, .ud-foot { padding-left: 14px; padding-right: 14px; }
  .ud-hide-sm { display: none; }
  .ud-show-sm { display: block; }
  .ud-col-check { padding-left: 14px !important; }
  .ud-namelink { max-width: 52vw; }
  .ud-drawer { width: 100vw; }
  .ud-dl { grid-template-columns: 1fr; gap: 2px; }
  .ud-dl dd { margin-bottom: 10px; }
}
`;
