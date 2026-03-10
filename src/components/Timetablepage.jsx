import { useState, useMemo } from "react";
import { useStore, DAYS, DAY_SHORT, fmt12 } from "./store";
import { Btn, PageHeader } from "./ui";
import { EntryModal } from "./EntryModal";

export function TimetablePage({ toast }) {
  const { teachers, subjects, classes, sections, periods, routines, deleteRoutine } = useStore();

  const [fClass,     setFClass]     = useState("");
  const [fSection,   setFSection]   = useState("");
  const [fTeacher,   setFTeacher]   = useState("");
  const [dragSub,    setDragSub]    = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const [modalOpen,  setModalOpen]  = useState(false);
  const [modalPre,   setModalPre]   = useState(null);

  const closeModal = () => { setModalOpen(false); setModalPre(null); };

  const sortedPeriods = useMemo(() => [...periods].sort((a, b) => a.number - b.number), [periods]);

  // Sections filtered by selected class
  const fSections = useMemo(() =>
    fClass ? sections.filter(s => Number(s.classId) === Number(fClass)) : sections,
    [fClass, sections]
  );

  // When class changes, reset section if it no longer belongs to the class
  const handleClassChange = (val) => {
    setFClass(val);
    setFSection("");
  };

  // ── Cell lookup ────────────────────────────────────────────
  // Returns routines for a given (periodId, day) respecting filters
  const getCell = (periodId, day) =>
    routines.filter(r => {
      if (Number(r.periodId) !== Number(periodId) || r.day !== day) return false;
      if (fTeacher && Number(r.teacherId) !== Number(fTeacher))     return false;
      if (fClass   && Number(r.classId)   !== Number(fClass))       return false;
      if (fSection && Number(r.sectionId) !== Number(fSection))     return false;
      return true;
    });

  // ── Modal openers ──────────────────────────────────────────
  const openEdit = (r) => {
    setModalPre({ routineId: r.id });
    setModalOpen(true);
  };

  const openNew = (periodId, day) => {
    setModalPre({
      periodId,
      day,
      classId:   fClass   ? Number(fClass)   : "",
      sectionId: fSection ? Number(fSection) : "",
    });
    setModalOpen(true);
  };

  const openDrop = (periodId, day) => {
    if (!dragSub) return;
    const occupied = routines.filter(
      r => Number(r.periodId) === Number(periodId) && r.day === day &&
        (!fClass   || Number(r.classId)   === Number(fClass))   &&
        (!fSection || Number(r.sectionId) === Number(fSection))
    );
    setModalPre({
      subjectId:    Number(dragSub),
      periodId:     Number(periodId),
      day,
      classId:      fClass   ? Number(fClass)   : "",
      sectionId:    fSection ? Number(fSection) : "",
      replacingIds: occupied.map(r => r.id),
    });
    setModalOpen(true);
    setDropTarget(null);
    setDragSub(null);
  };

  // ── PDF export ─────────────────────────────────────────────
  const exportPDF = () => {
    const win = window.open("", "_blank");
    const rows = sortedPeriods.map(p => {
      const cells = DAYS.map(day => {
        const entries = routines.filter(r =>
          Number(r.periodId) === Number(p.id) && r.day === day &&
          (!fClass   || Number(r.classId)   === Number(fClass))   &&
          (!fSection || Number(r.sectionId) === Number(fSection)) &&
          (!fTeacher || Number(r.teacherId) === Number(fTeacher))
        );
        if (!entries.length) return `<td style="border:1px solid #e5e7eb;padding:8px;color:#d1d5db;text-align:center">–</td>`;
        return `<td style="border:1px solid #e5e7eb;padding:4px;vertical-align:top">${entries.map(r => {
          const sub = subjects.find(s => Number(s.id) === Number(r.subjectId));
          const tch = teachers.find(t => Number(t.id) === Number(r.teacherId));
          const cls = classes.find(c => Number(c.id) === Number(r.classId));
          const sec = sections.find(s => Number(s.id) === Number(r.sectionId));
          return `<div style="background:${sub?.color}22;border-left:3px solid ${sub?.color};padding:4px 6px;border-radius:4px;margin-bottom:3px;font-size:11px">
            <b style="color:${sub?.color}">${sub?.name || ""}</b><br>
            <span style="color:#6b7280">${tch?.name || ""}</span><br>
            <span style="color:#9ca3af">${cls?.name || ""} ${sec?.name || ""}</span>
          </div>`;
        }).join("")}</td>`;
      }).join("");
      return `<tr>
        <td style="border:1px solid #e5e7eb;padding:8px;font-size:11px;text-align:center;background:#f9fafb;font-weight:600">
          P${p.number}<br><small style="color:#9ca3af;font-weight:400">${fmt12(p.start)}</small>
        </td>${cells}
      </tr>`;
    }).join("");
    win.document.write(`<html><head><title>Timetable</title><style>
      body{font-family:sans-serif;padding:20px}
      table{width:100%;border-collapse:collapse}
      th{background:#f3f4f6;padding:8px;border:1px solid #e5e7eb;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:#6b7280}
    </style></head><body>
      <h1 style="font-size:18px;font-weight:700;margin-bottom:16px">School Timetable</h1>
      <table><thead><tr><th>Period</th>${DAYS.map(d => `<th>${d}</th>`).join("")}</tr></thead>
      <tbody>${rows}</tbody></table>
    </body></html>`);
    win.document.close();
    setTimeout(() => win.print(), 500);
  };

  const activeFilters = [fClass, fSection, fTeacher].filter(Boolean).length;

  return (
    <div>
      <PageHeader
        title="Timetable"
        sub="Click any slot to assign · Drag subjects from sidebar · Click entry to edit"
        action={
          <div className="flex gap-2">
            <Btn variant="secondary" onClick={() => window.print()}>🖨️ Print</Btn>
            <Btn variant="secondary" onClick={exportPDF}>⬇️ PDF</Btn>
          </div>
        }
      />

      {/* ── Filters ── */}
      <div className="flex flex-wrap gap-3 mb-5 p-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">

        {/* Class filter */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide px-1">Class</label>
          <select
            value={fClass}
            onChange={e => handleClassChange(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 min-w-[130px]"
          >
            <option value="">All Classes</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        {/* Section filter — only shows sections belonging to selected class */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide px-1">Section</label>
          <select
            value={fSection}
            onChange={e => setFSection(e.target.value)}
            disabled={!fClass}
            className="px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 min-w-[130px] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <option value="">All Sections</option>
            {fSections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        {/* Teacher filter */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide px-1">Teacher</label>
          <select
            value={fTeacher}
            onChange={e => setFTeacher(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 min-w-[150px]"
          >
            <option value="">All Teachers</option>
            {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>

        {/* Clear + count */}
        <div className="flex items-end gap-3 ml-auto">
          {activeFilters > 0 && (
            <Btn variant="ghost" onClick={() => { setFClass(""); setFSection(""); setFTeacher(""); }}>
              Clear filters ✕
            </Btn>
          )}
          <span className="text-xs text-gray-400 self-center pb-1">{routines.length} total entries</span>
        </div>
      </div>

      {/* ── Active filter chips ── */}
      {activeFilters > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {fClass && (() => {
            const cls = classes.find(c => Number(c.id) === Number(fClass));
            return cls ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-semibold">
                🏫 {cls.name}
                <button onClick={() => handleClassChange("")} className="hover:text-rose-500 ml-0.5">✕</button>
              </span>
            ) : null;
          })()}
          {fSection && (() => {
            const sec = sections.find(s => Number(s.id) === Number(fSection));
            return sec ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 rounded-full text-xs font-semibold">
                § {sec.name}
                <button onClick={() => setFSection("")} className="hover:text-rose-500 ml-0.5">✕</button>
              </span>
            ) : null;
          })()}
          {fTeacher && (() => {
            const tch = teachers.find(t => Number(t.id) === Number(fTeacher));
            return tch ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-full text-xs font-semibold">
                👤 {tch.name}
                <button onClick={() => setFTeacher("")} className="hover:text-rose-500 ml-0.5">✕</button>
              </span>
            ) : null;
          })()}
        </div>
      )}

      <div className="flex gap-4 items-start">

        {/* ── Subject drag sidebar ── */}
        <div className="w-32 flex-shrink-0 sticky top-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-3">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Drag →</p>
            <p className="text-[10px] text-gray-300 dark:text-gray-600 mb-3 leading-tight">onto any slot to assign or replace</p>
            <div className="flex flex-col gap-2">
              {subjects.map(s => (
                <div key={s.id} draggable
                  onDragStart={() => setDragSub(s.id)}
                  onDragEnd={() => setDragSub(null)}
                  className={`px-2 py-2 rounded-xl text-white text-xs font-semibold cursor-grab active:cursor-grabbing active:scale-95 transition-all text-center select-none ${dragSub === s.id ? "ring-2 ring-white/60 shadow-lg" : ""}`}
                  style={{ background: s.color }}>
                  {s.name}
                </div>
              ))}
              {!subjects.length && <p className="text-xs text-gray-400">Add subjects first</p>}
            </div>
          </div>
        </div>

        {/* ── Timetable grid ── */}
        <div className="flex-1 overflow-x-auto">
          {sortedPeriods.length ? (
            <table className="w-full border-separate border-spacing-1 min-w-[640px]">
              <thead>
                <tr>
                  <th className="w-24 text-left px-2 py-2 text-xs font-semibold text-gray-400 uppercase">Period</th>
                  {DAYS.map((d, i) => (
                    <th key={d} className="text-center px-2 py-2 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                      {DAY_SHORT[i]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sortedPeriods.map(p => (
                  <tr key={p.id}>
                    <td className="pr-1">
                      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl px-2 py-2 text-center">
                        <div className="text-xs font-bold text-gray-600 dark:text-gray-300">P{p.number}</div>
                        <div className="text-[10px] text-gray-400">{fmt12(p.start)}</div>
                        <div className="text-[10px] text-gray-300">{fmt12(p.end)}</div>
                      </div>
                    </td>
                    {DAYS.map(day => {
                      const cells    = getCell(p.id, day);
                      const isEmpty  = cells.length === 0;
                      const isTarget = dropTarget?.periodId === p.id && dropTarget?.day === day;

                      return (
                        <td key={day} className="align-top">
                          <div
                            onDragOver={e => { e.preventDefault(); setDropTarget({ periodId: p.id, day }); }}
                            onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setDropTarget(null); }}
                            onDrop={() => openDrop(p.id, day)}
                            onClick={() => !dragSub && isEmpty && openNew(p.id, day)}
                            className={`min-h-[76px] rounded-xl border-2 transition-all duration-150 p-1 flex flex-col gap-1
                              ${isTarget
                                ? "border-indigo-400 bg-indigo-50/80 dark:bg-indigo-900/20 scale-[1.02] shadow-md"
                                : dragSub && !isEmpty
                                  ? "border-dashed border-amber-300 dark:border-amber-700 bg-amber-50/40"
                                  : dragSub
                                    ? "border-dashed border-indigo-300 dark:border-indigo-700 bg-indigo-50/20"
                                    : !isEmpty
                                      ? "border-transparent bg-gray-50 dark:bg-gray-800/30 hover:border-gray-200 dark:hover:border-gray-700"
                                      : "border-dashed border-gray-200 dark:border-gray-700 bg-gray-50/50 hover:border-indigo-300 hover:bg-indigo-50/30 cursor-pointer"
                              }`}
                          >
                            {/* Filled cells */}
                            {cells.map(r => {
                              const sub = subjects.find(s => Number(s.id) === Number(r.subjectId));
                              const tch = teachers.find(t => Number(t.id) === Number(r.teacherId));
                              const cls = classes.find(c => Number(c.id) === Number(r.classId));
                              const sec = sections.find(s => Number(s.id) === Number(r.sectionId));
                              if (!sub) return null;
                              return (
                                <div key={r.id}
                                  onClick={e => { e.stopPropagation(); if (!dragSub) openEdit(r); }}
                                  className="relative rounded-lg p-1.5 cursor-pointer transition-all group/c hover:brightness-95 hover:shadow-sm"
                                  style={{ background: sub.color + "22", borderLeft: `3px solid ${sub.color}` }}
                                >
                                  <div className="text-[11px] font-bold leading-tight" style={{ color: sub.color }}>{sub.name}</div>
                                  {tch && <div className="text-[10px] text-gray-500 dark:text-gray-400 truncate">👤 {tch.name}</div>}
                                  {cls && sec && <div className="text-[10px] text-gray-400">🏫 {cls.name} · {sec.name}</div>}
                                  {/* Quick delete */}
                                  <button
                                    onClick={async e => {
                                      e.stopPropagation();
                                      try { await deleteRoutine(r.id); toast("Removed"); }
                                      catch(err) { toast(err.message, "error"); }
                                    }}
                                    className="absolute top-1 right-1 opacity-0 group-hover/c:opacity-100 w-4 h-4 flex items-center justify-center rounded-full bg-white/80 dark:bg-gray-900/80 text-gray-400 hover:text-rose-500 text-[10px] transition-all shadow-sm"
                                  >✕</button>
                                </div>
                              );
                            })}

                            {/* Drop indicator */}
                            {isTarget && (
                              <div className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1">
                                <span className="text-[10px] text-indigo-500 font-bold">
                                  {!isEmpty ? "🔄 Drop to replace" : "⬇ Drop here"}
                                </span>
                              </div>
                            )}

                            {/* Empty slot CTA */}
                            {isEmpty && !isTarget && (
                              <div className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2">
                                {dragSub
                                  ? <span className="text-[10px] text-indigo-400 font-medium">drop here</span>
                                  : <>
                                      <span className="text-lg text-gray-200 dark:text-gray-700">+</span>
                                      <span className="text-[10px] text-gray-300 dark:text-gray-600">assign</span>
                                    </>
                                }
                              </div>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-12 text-center text-gray-400">
              Add periods first to build the timetable.
            </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <EntryModal
          open={modalOpen}
          onClose={closeModal}
          toast={toast}
          prefill={modalPre}
        />
      )}
    </div>
  );
}