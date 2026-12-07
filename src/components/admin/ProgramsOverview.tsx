"use client";

import React from "react";
import type { ProgramDefinition } from "@/lib/programsData";

interface Learner {
  id: string;
  name: string;
  role: string;
  enrolledPrograms: { programId: string }[];
}

interface Props {
  programs: ProgramDefinition[];
  /** { [programId]: completed module ids } */
  progress: Record<string, string[]>;
  students: Learner[];
  loading?: boolean;
  onManage: (programId: string) => void;
  onEnroll: (programId?: string) => void;
  onViewUsers: () => void;
}

const AVATAR_COLORS = ["#9A7B1A", "#2563EB", "#0D9488", "#7C3AED", "#DB2777", "#EA580C", "#4F46E5"];
const avatarColor = (name: string) =>
  AVATAR_COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length];
const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() || "").join("") || "?";

type Status = { label: string; tone: "neutral" | "amber" | "green" };
const statusFor = (pct: number, learners: number): Status => {
  if (pct >= 100) return { label: "Completed", tone: "green" };
  if (pct > 0) return { label: "In progress", tone: "amber" };
  return { label: learners > 0 ? "Starting" : "Not started", tone: "neutral" };
};

const Icon = {
  layers: <path d="m12 2 9 5-9 5-9-5 9-5Zm-9 10 9 5 9-5M3 17l9 5 9-5" />,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  gauge: <><path d="M12 14l4-4" /><path d="M3.34 19a10 10 0 1 1 17.32 0" /></>,
  userPlus: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" /></>,
  calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>,
  external: <><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></>,
  arrow: <><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></>,
};
const Svg = ({ d, size = 16 }: { d: React.ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

export default function ProgramsOverview({ programs, progress, students, loading, onManage, onEnroll, onViewUsers }: Props) {
  const learners = students.filter((s) => s.role !== "admin");

  const rows = programs.map((program) => {
    const total = program.modules?.length || 0;
    const done = (progress[program.id] || []).filter((id) => program.modules.some((m) => m.id === id));
    const pct = total > 0 ? Math.round((done.length / total) * 100) : 0;
    const enrolled = learners.filter((s) => (s.enrolledPrograms || []).some((ep) => ep.programId === program.id));
    const next = program.modules.find((m) => !done.includes(m.id));
    return { program, total, done: done.length, pct, enrolled, next, status: statusFor(pct, enrolled.length) };
  });

  const enrolledAny = learners.filter((s) => (s.enrolledPrograms || []).length > 0).length;
  const unassigned = learners.length - enrolledAny;
  const avgProgress = rows.length ? Math.round(rows.reduce((a, r) => a + r.pct, 0) / rows.length) : 0;
  const activePrograms = rows.filter((r) => r.status.tone !== "green").length;

  const kpis = [
    { label: "Programs", value: programs.length, hint: `${activePrograms} running`, icon: Icon.layers },
    { label: "Enrolled learners", value: enrolledAny, hint: `of ${learners.length} student accounts`, icon: Icon.users },
    { label: "Avg. curriculum progress", value: `${avgProgress}%`, hint: "across all programs", icon: Icon.gauge, bar: avgProgress },
    {
      label: "Not enrolled",
      value: unassigned,
      hint: unassigned > 0 ? "students waiting for a cohort" : "everyone is enrolled",
      icon: Icon.userPlus,
      action: unassigned > 0 ? { text: "Review", onClick: onViewUsers } : undefined,
    },
  ];

  return (
    <div className="po">
      <style>{CSS}</style>

      <section className="po-kpis" aria-label="Key figures">
        {kpis.map((k) => (
          <div key={k.label} className="po-kpi">
            <div className="po-kpi-top">
              <span className="po-kpi-label">{k.label}</span>
              <span className="po-kpi-icon"><Svg d={k.icon} size={15} /></span>
            </div>
            <div className="po-kpi-value">{loading ? <span className="po-skel" /> : k.value}</div>
            {"bar" in k && typeof k.bar === "number" && (
              <div className="po-bar po-bar-sm"><span style={{ width: `${k.bar}%` }} /></div>
            )}
            <div className="po-kpi-hint">
              <span>{k.hint}</span>
              {k.action && (
                <button type="button" className="po-link" onClick={k.action.onClick}>{k.action.text} →</button>
              )}
            </div>
          </div>
        ))}
      </section>

      <section className="po-card">
        <header className="po-card-head">
          <div>
            <h2>All programs</h2>
            <p>{programs.length} {programs.length === 1 ? "program" : "programs"} · click a row to manage its curriculum</p>
          </div>
        </header>

        <div className="po-table" role="table" aria-label="Programs">
          <div className="po-row po-row-head" role="row">
            <span role="columnheader">Program</span>
            <span role="columnheader">Schedule</span>
            <span role="columnheader">Learners</span>
            <span role="columnheader">Curriculum</span>
            <span role="columnheader">Status</span>
            <span role="columnheader" className="po-right">Actions</span>
          </div>

          {rows.length === 0 && <div className="po-empty">No programs yet.</div>}

          {rows.map(({ program, total, done, pct, enrolled, next, status }) => (
            <div
              key={program.id}
              className="po-row"
              role="row"
              tabIndex={0}
              onClick={() => onManage(program.id)}
              onKeyDown={(e) => { if (e.key === "Enter") onManage(program.id); }}
            >
              <div className="po-cell po-program" role="cell">
                <span className="po-mark" style={{ background: `${avatarColor(program.title)}14`, color: avatarColor(program.title) }}>
                  {initials(program.title)}
                </span>
                <div className="po-min0">
                  <div className="po-title">{program.title}</div>
                  <div className="po-sub">
                    <code>{program.id}</code>
                    <span>·</span>
                    <span>{program.badge}</span>
                  </div>
                </div>
              </div>

              <div className="po-cell" role="cell">
                <span className="po-mlabel">Schedule</span>
                <div className="po-strong po-iconline"><Svg d={Icon.calendar} size={13} />{program.schedule}</div>
                <div className="po-sub">{program.duration}</div>
              </div>

              <div className="po-cell" role="cell">
                <span className="po-mlabel">Learners</span>
                {enrolled.length === 0 ? (
                  <span className="po-muted">None yet</span>
                ) : (
                  <div className="po-learners">
                    <div className="po-stack">
                      {enrolled.slice(0, 4).map((s) => (
                        <span key={s.id} title={s.name} style={{ background: avatarColor(s.name) }}>{initials(s.name)}</span>
                      ))}
                      {enrolled.length > 4 && <span className="po-more">+{enrolled.length - 4}</span>}
                    </div>
                    <span className="po-strong">{enrolled.length}</span>
                  </div>
                )}
              </div>

              <div className="po-cell" role="cell">
                <span className="po-mlabel">Curriculum</span>
                <div className="po-progress">
                  <div className="po-bar"><span className={pct >= 100 ? "is-done" : ""} style={{ width: `${pct}%` }} /></div>
                  <span className="po-strong po-pct">{pct}%</span>
                </div>
                <div className="po-sub">
                  {done} of {total} modules{next ? <> · next: <span className="po-next">{next.title}</span></> : null}
                </div>
              </div>

              <div className="po-cell" role="cell">
                <span className="po-mlabel">Status</span>
                <span className={`po-pill po-${status.tone}`}><i />{status.label}</span>
              </div>

              <div className="po-cell po-actions" role="cell" onClick={(e) => e.stopPropagation()}>
                <a className="po-iconbtn" href={program.link} target="_blank" rel="noopener noreferrer" title="Open public page" aria-label={`Open ${program.title} public page`}>
                  <Svg d={Icon.external} size={14} />
                </a>
                <button type="button" className="po-iconbtn" title="Enroll a user" aria-label={`Enroll a user in ${program.title}`} onClick={() => onEnroll(program.id)}>
                  <Svg d={Icon.userPlus} size={14} />
                </button>
                <button type="button" className="po-btn" onClick={() => onManage(program.id)}>
                  Manage <Svg d={Icon.arrow} size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const CSS = `
.po { display: flex; flex-direction: column; gap: 20px; padding-top: 24px; color: #0F172A; }
.po-kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.po-kpi { background: #fff; border: 1px solid #E2E8F0; border-radius: 12px; padding: 16px 18px; box-shadow: 0 1px 2px rgba(15,23,42,.04); display: flex; flex-direction: column; gap: 6px; }
.po-kpi-top { display: flex; align-items: center; justify-content: space-between; }
.po-kpi-label { font-size: 12.5px; font-weight: 600; color: #64748B; }
.po-kpi-icon { width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; background: rgba(154,123,26,.1); color: #9A7B1A; }
.po-kpi-value { font-size: 28px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.1; font-variant-numeric: tabular-nums; min-height: 31px; }
.po-kpi-hint { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; color: #94A3B8; }
.po-link { background: none; border: 0; padding: 0; color: #9A7B1A; font-weight: 700; font-size: 12px; cursor: pointer; white-space: nowrap; }
.po-link:hover { text-decoration: underline; }
.po-skel { display: inline-block; width: 48px; height: 24px; border-radius: 6px; background: linear-gradient(90deg,#F1F5F9,#E2E8F0,#F1F5F9); background-size: 200% 100%; animation: po-shimmer 1.2s infinite; }
@keyframes po-shimmer { to { background-position: -200% 0; } }

.po-card { background: #fff; border: 1px solid #E2E8F0; border-radius: 12px; box-shadow: 0 1px 2px rgba(15,23,42,.04); overflow: hidden; }
.po-card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 20px; border-bottom: 1px solid #F1F5F9; }
.po-card-head h2 { margin: 0; font-size: 15px; font-weight: 700; }
.po-card-head p { margin: 2px 0 0; font-size: 12.5px; color: #64748B; }

.po-row { display: grid; grid-template-columns: minmax(240px, 2.2fr) minmax(150px, 1.3fr) minmax(110px, .9fr) minmax(190px, 1.5fr) minmax(110px, .8fr) 170px; align-items: center; gap: 16px; padding: 14px 20px; border-bottom: 1px solid #F1F5F9; }
.po-row:last-child { border-bottom: 0; }
.po-row:not(.po-row-head) { cursor: pointer; transition: background-color .12s ease; }
.po-row:not(.po-row-head):hover { background: #FAFAF7; }
.po-row:not(.po-row-head):focus-visible { outline: 2px solid #9A7B1A; outline-offset: -2px; }
.po-row-head { padding-top: 10px; padding-bottom: 10px; background: #F8FAFC; font-size: 11.5px; font-weight: 600; color: #64748B; text-transform: uppercase; letter-spacing: .04em; }
.po-right { text-align: right; }
.po-cell { min-width: 0; font-size: 13px; }
.po-min0 { min-width: 0; }
.po-mlabel { display: none; }
.po-program { display: flex; align-items: center; gap: 12px; }
.po-mark { width: 36px; height: 36px; border-radius: 9px; display: grid; place-items: center; font-weight: 800; font-size: 12.5px; flex-shrink: 0; }
.po-title { font-weight: 700; font-size: 13.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.po-sub { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 3px; font-size: 12px; color: #64748B; }
.po-sub code { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 11px; background: #F1F5F9; color: #475569; padding: 1px 6px; border-radius: 4px; }
.po-strong { font-weight: 600; color: #0F172A; }
.po-muted { color: #94A3B8; font-size: 12.5px; }
.po-iconline { display: inline-flex; align-items: center; gap: 6px; }
.po-iconline svg { color: #94A3B8; flex-shrink: 0; }
.po-next { color: #334155; font-weight: 600; }

.po-learners { display: flex; align-items: center; gap: 8px; }
.po-stack { display: flex; }
.po-stack span { width: 26px; height: 26px; border-radius: 50%; border: 2px solid #fff; color: #fff; display: grid; place-items: center; font-size: 10px; font-weight: 700; margin-left: -7px; }
.po-stack span:first-child { margin-left: 0; }
.po-stack .po-more { background: #E2E8F0; color: #475569; }

.po-progress { display: flex; align-items: center; gap: 10px; }
.po-bar { flex: 1; height: 6px; border-radius: 999px; background: #EEF2F6; overflow: hidden; }
.po-bar span { display: block; height: 100%; border-radius: 999px; background: #9A7B1A; transition: width .4s ease; }
.po-bar span.is-done { background: #10B981; }
.po-bar-sm { height: 4px; margin: 2px 0; }
.po-pct { font-size: 12px; min-width: 34px; text-align: right; font-variant-numeric: tabular-nums; }

.po-pill { display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; border: 1px solid transparent; }
.po-pill i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.po-neutral { background: #F1F5F9; color: #475569; border-color: #E2E8F0; }
.po-amber { background: #FFFBEB; color: #B45309; border-color: #FDE68A; }
.po-green { background: #ECFDF5; color: #047857; border-color: #A7F3D0; }

.po-actions { display: flex; justify-content: flex-end; align-items: center; gap: 6px; }
.po-iconbtn { width: 32px; height: 32px; border-radius: 8px; border: 1px solid #E2E8F0; background: #fff; color: #475569; display: grid; place-items: center; cursor: pointer; transition: all .12s ease; }
.po-iconbtn:hover { border-color: #CBD5E1; color: #0F172A; background: #F8FAFC; }
.po-btn { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 12px; border-radius: 8px; border: 1px solid #0F172A; background: #0F172A; color: #fff; font-size: 12.5px; font-weight: 600; cursor: pointer; transition: background .12s ease; }
.po-btn:hover { background: #1E293B; }
.po-empty { padding: 40px 20px; text-align: center; color: #94A3B8; font-size: 13px; }

@media (max-width: 1100px) {
  .po-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .po-row { grid-template-columns: minmax(220px, 2fr) minmax(140px, 1.2fr) minmax(100px, .8fr) minmax(170px, 1.4fr) 150px; }
  .po-row > :nth-child(5) { display: none; }
}
@media (max-width: 760px) {
  .po { padding-top: 14px; gap: 14px; }
  .po-kpis { gap: 10px; }
  .po-kpi { padding: 12px 14px; }
  .po-kpi-value { font-size: 22px; min-height: 25px; }
  .po-kpi-hint { flex-direction: column; align-items: flex-start; gap: 2px; }
  .po-card-head { padding: 14px 16px; }
  .po-row-head { display: none; }
  .po-row { grid-template-columns: 1fr 1fr; gap: 12px 14px; padding: 16px; }
  .po-program, .po-actions, .po-row > :nth-child(4) { grid-column: 1 / -1; }
  .po-mlabel { display: block; font-size: 11px; font-weight: 600; color: #94A3B8; text-transform: uppercase; letter-spacing: .04em; margin-bottom: 4px; }
  .po-actions { justify-content: stretch; padding-top: 4px; border-top: 1px solid #F1F5F9; }
  .po-btn { flex: 1; justify-content: center; }
}
`;
