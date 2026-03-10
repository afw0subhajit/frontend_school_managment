import { useState, useMemo } from "react";
import { useStore } from "./store";
import { DAYS, fmt12 } from "./store";
import { Btn, PageHeader, Modal } from "./ui";
import { PrereqCheck } from "./ui";
import { autoScheduleEngine } from "./engine";
import { SectionSelector, GeneralSettings, SubjectConfigTable } from "./AutoScheduleComponents";
import { WeekGrid } from "./TeacherAvailabilityPanel";

// ============================================================
// AUTO-SCHEDULE PREVIEW — teacher availability inline panel
// ============================================================
function PreviewTeacherPanel({ previewRoutines, config, subjects, sections, classes, teachers, sortedPeriods }) {
  const usedDays = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"].slice(0, config.daysCount);
  const totalSlots = sortedPeriods.length * usedDays.length;

  const teacherStats = teachers.map(t => {
    const assignedSlots = previewRoutines.filter(r => Number(r.teacherId) === Number(t.id));
    const assignedCount = assignedSlots.length;
    const freeCount     = totalSlots - assignedCount;
    const busyMap = {};
    for (const day of usedDays) busyMap[day] = new Set();
    for (const r of assignedSlots) busyMap[r.day]?.add(r.periodId);
    return { teacher: t, assignedCount, freeCount, totalSlots, busyMap, teacherEntries: assignedSlots,
      assignedSubjectIds: [...new Set(assignedSlots.map(r => r.subjectId))] };
  });

  const fullyFree   = teacherStats.filter(ts => ts.assignedCount === 0);
  const partial     = teacherStats.filter(ts => ts.assignedCount > 0 && ts.freeCount > 0);
  const fullyBooked = teacherStats.filter(ts => ts.freeCount === 0 && ts.assignedCount > 0);

  return (
    <div className="mt-6 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="font-bold text-gray-900 dark:text-white">👨‍🏫 Teacher Availability Overview</h3>
          <p className="text-xs text-gray-400 mt-0.5">Based on the generated schedule</p>
        </div>
        <div className="flex gap-2 text-xs flex-wrap">
          {fullyFree.length > 0   && <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 font-semibold border border-emerald-100 dark:border-emerald-800">{fullyFree.length} fully free</span>}
          {partial.length > 0     && <span className="px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-900/20 text-sky-600 font-semibold border border-sky-100 dark:border-sky-800">{partial.length} partially assigned</span>}
          {fullyBooked.length > 0 && <span className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-900/20 text-rose-500 font-semibold border border-rose-100 dark:border-rose-800">{fullyBooked.length} fully booked</span>}
        </div>
      </div>
      <div className="divide-y divide-gray-50 dark:divide-gray-800/50">
        {teacherStats.sort((a, b) => a.assignedCount - b.assignedCount).map(({ teacher: t, assignedCount, freeCount, busyMap, assignedSubjectIds, teacherEntries }) => {
          const pct = totalSlots > 0 ? Math.round((assignedCount / totalSlots) * 100) : 0;
          const isFullyFree   = assignedCount === 0;
          const isFullyBooked = freeCount === 0 && assignedCount > 0;
          return (
            <div key={t.id} className="px-6 py-4">
              <div className="flex items-start gap-3 flex-wrap">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 ${isFullyFree ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600" : isFullyBooked ? "bg-rose-100 dark:bg-rose-900/30 text-rose-500" : "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600"}`}>
                  {t.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-semibold text-sm text-gray-900 dark:text-white">{t.name}</span>
                    {isFullyFree   && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600">✅ Fully Free</span>}
                    {isFullyBooked && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-500">🔴 Fully Booked</span>}
                    {!isFullyFree && !isFullyBooked && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-100 dark:bg-sky-900/30 text-sky-600">{freeCount} free slots</span>}
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex-1 max-w-[160px] h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${isFullyBooked ? "bg-rose-400" : pct > 60 ? "bg-amber-400" : "bg-indigo-400"}`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-[10px] text-gray-500 tabular-nums">{assignedCount}/{totalSlots} ({pct}%)</span>
                  </div>
                  {assignedSubjectIds.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {assignedSubjectIds.map(sid => {
                        const sub = subjects.find(s => s.id === sid);
                        return sub ? <span key={sid} className="text-[10px] px-1.5 py-0.5 rounded-md text-white font-semibold" style={{ background: sub.color }}>{sub.name}</span> : null;
                      })}
                    </div>
                  )}
                  <WeekGrid busyMap={busyMap} sortedPeriods={sortedPeriods} usedDays={usedDays} subjects={subjects} teacherEntries={teacherEntries} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// AUTO SCHEDULE PAGE (main orchestrator)
// ============================================================
export function AutoSchedulePage({ toast, setPage }) {
  const { teachers, subjects, classes, sections, periods, routines, setRoutines, bulkSaveRoutines, clearRoutines } = useStore();
  const sortedPeriods = useMemo(() => [...periods].sort((a, b) => a.number - b.number), [periods]);

  const [config, setConfig] = useState({ daysCount: 6, clearExisting: true, avoidSameDaySubject: false, tiffinAfterPeriod: 0 });
  const hasTiffin = config.tiffinAfterPeriod > 0;
  const maxBefore = hasTiffin ? sortedPeriods.filter(p => p.number <= config.tiffinAfterPeriod).length : sortedPeriods.length;
  const maxAfter  = hasTiffin ? sortedPeriods.filter(p => p.number > config.tiffinAfterPeriod).length  : 0;
  const activeDays = config.daysCount;

  const [previewRoutines, setPreviewRoutines] = useState([]);
  const [scheduleLog,     setScheduleLog]     = useState([]);
  const [generating,      setGenerating]      = useState(false);
  const [done,            setDone]            = useState(false);
  const [formatModal,     setFormatModal]     = useState(false);
  const [selectedSectionId, setSelectedSectionId] = useState(null);

  const [classSubjects, setClassSubjects] = useState(() => {
    const init = {};
    for (const cls of classes) {
      init[cls.id] = {};
      for (const sub of subjects) {
        const hasQualified = teachers.some(t => (t.subjectIds || []).map(Number).includes(Number(sub.id)));
        init[cls.id][sub.id] = { enabled: hasQualified, teacherId: "auto", periodsPerDay: 1, daysPerWeek: 6, beforeTiffin: 1, afterTiffin: 0 };
      }
    }
    return init;
  });

  const getCS = (classId) => {
    const existing = classSubjects[classId] || {};
    const merged = {};
    for (const sub of subjects) {
      merged[sub.id] = existing[sub.id] || (() => {
        const hasQualified = teachers.some(t => (t.subjectIds || []).map(Number).includes(Number(sub.id)));
        return { enabled: hasQualified, teacherId: "auto", periodsPerDay: 1, daysPerWeek: activeDays, beforeTiffin: 1, afterTiffin: 0 };
      })();
    }
    return merged;
  };

  const updateCS = (classId, subjectId, patch) => {
    setClassSubjects(prev => {
      const cur   = getCS(classId);
      const entry = { ...cur[subjectId], ...patch };
      if ("periodsPerDay" in patch) {
        const pd = patch.periodsPerDay;
        entry.beforeTiffin = hasTiffin ? Math.min(entry.beforeTiffin, Math.min(pd, maxBefore)) : pd;
        entry.afterTiffin  = hasTiffin ? Math.min(pd - entry.beforeTiffin, maxAfter) : 0;
      }
      if ("beforeTiffin" in patch) {
        const bf = Math.max(0, Math.min(patch.beforeTiffin, Math.min(entry.periodsPerDay, maxBefore)));
        entry.beforeTiffin = bf;
        entry.afterTiffin  = Math.min(entry.periodsPerDay - bf, maxAfter);
      }
      if ("afterTiffin" in patch) {
        const af = Math.max(0, Math.min(patch.afterTiffin, Math.min(entry.periodsPerDay, maxAfter)));
        entry.afterTiffin  = af;
        entry.beforeTiffin = Math.min(entry.periodsPerDay - af, maxBefore);
      }
      if ("daysPerWeek" in patch) entry.daysPerWeek = Math.max(1, Math.min(patch.daysPerWeek, activeDays));
      return { ...prev, [classId]: { ...cur, [subjectId]: entry } };
    });
  };

  const targetSections  = selectedSectionId === null ? sections : sections.filter(s => s.id === selectedSectionId);
  const targetClassIds  = [...new Set(targetSections.map(s => s.classId))];
  const allSections     = sections.map(s => ({ ...s, className: classes.find(c => c.id === s.classId)?.name || "?" }));

  const buildAutoAssignments = () => {
    const assignments = {};
    const teacherLoad = {};
    for (const sec of targetSections) {
      assignments[sec.id] = [];
      const csMap = getCS(sec.classId);
      for (const sub of subjects) {
        const cs = csMap[sub.id];
        if (!cs?.enabled) continue;
        const qualifiedTeachers = teachers.filter(t => (t.subjectIds || []).map(Number).includes(Number(sub.id)));
        let teacherId = cs.teacherId;
        if (!teacherId || teacherId === "auto") {
          if (!qualifiedTeachers.length) continue;
          teacherId = qualifiedTeachers.map(t => ({ id: t.id, load: teacherLoad[t.id] || 0 })).sort((a, b) => a.load - b.load)[0].id;
        } else if (!teachers.find(t => t.id === teacherId)) continue;
        teacherLoad[teacherId] = (teacherLoad[teacherId] || 0) + 1;
        const pd  = cs.periodsPerDay || 1;
        const dpw = cs.daysPerWeek ?? activeDays;
        const bf  = hasTiffin ? (cs.beforeTiffin ?? 1) : pd;
        const af  = hasTiffin ? (cs.afterTiffin  ?? 0) : 0;
        assignments[sec.id].push({ subjectId: sub.id, teacherId, periodsPerDay: pd, daysPerWeek: dpw,
          beforeTiffin: hasTiffin ? bf : null, afterTiffin: hasTiffin ? af : null });
      }
    }
    return assignments;
  };

  const runGenerate = () => {
    setGenerating(true);
    const subjectAssignments = buildAutoAssignments();
    setTimeout(() => {
      try {
        const result = autoScheduleEngine({
          teachers, subjects, classes, sections: targetSections, periods,
          existingRoutines: routines,
          config: {
            ...config,
            sectionIds: targetSections.map(s => s.id),
            subjectAssignments,
            // clearAll = true only when wiping the whole timetable (no section filter)
            clearAll: config.clearExisting && selectedSectionId === null,
          },
        });
        setPreviewRoutines(result.routines);
        setScheduleLog(result.log);
      } catch (e) {
        toast("Generation failed: " + e.message, "error");
      }
      setGenerating(false);
    }, 900);
  };

  const [applying, setApplying] = useState(false);

  const applySchedule = async () => {
    setApplying(true);
    try {
      // Strip local preview IDs — server will assign real auto-increment IDs
      const routinesToSend = previewRoutines.map(({ id, ...rest }) => rest);
      const result = await bulkSaveRoutines({
        routines: routinesToSend,
        clearAll: config.clearExisting && selectedSectionId === null,
        clearSectionIds: config.clearExisting && selectedSectionId ? [selectedSectionId] : [],
      });
      setDone(true);
      if (result?.skipped?.length > 0) {
        toast(`${result.count} saved, ${result.skipped.length} skipped (teacher conflicts). Schedule was adjusted.`, "warn");
      } else {
        toast(`${result?.count ?? previewRoutines.length} entries applied!`, "success");
      }
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setApplying(false);
    }
  };

  const reset       = () => { setPreviewRoutines([]); setScheduleLog([]); setDone(false); };
  const formatAll   = async () => { try { await clearRoutines(); setFormatModal(false); reset(); toast("All cleared!", "success"); } catch(e) { toast(e.message, "error"); } };
  const prereqOk    = subjects.length > 0 && teachers.length > 0 && teachers.some(t => (t.subjectIds || []).length > 0) && sections.length > 0 && periods.length > 0;

  // ── DONE screen ──────────────────────────────────────────
  if (done) return (
    <div>
      <PageHeader title="Auto-Schedule" sub="Fully automated timetable generator" />
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-24 h-24 rounded-3xl bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center text-5xl mb-6 shadow-xl">✅</div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Schedule Applied!</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md text-sm">
          <strong className="text-gray-700 dark:text-gray-200">{previewRoutines.length} entries</strong> added.
          {scheduleLog.length > 0 && ` (${scheduleLog.length} warning(s))`}
        </p>
        <div className="flex gap-3 flex-wrap justify-center">
          <Btn variant="secondary" onClick={reset}>Generate Again</Btn>
          <Btn variant="gradient" onClick={() => setPage("timetable")}>View Timetable →</Btn>
          <button onClick={() => setFormatModal(true)} className="px-4 py-2 rounded-xl text-sm font-semibold border-2 border-rose-200 dark:border-rose-800 text-rose-500 hover:bg-rose-50 transition-all">🗑️ Format All</button>
        </div>
      </div>
      <Modal open={formatModal} onClose={() => setFormatModal(false)} title="Format All Timetable">
        <div className="flex flex-col gap-5">
          <div className="p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 rounded-xl text-sm text-rose-700 dark:text-rose-300">
            This will <strong>permanently delete all timetable entries</strong>. Cannot be undone.
          </div>
          <div className="flex justify-end gap-3">
            <Btn variant="secondary" onClick={() => setFormatModal(false)}>Cancel</Btn>
            <button onClick={formatAll} className="px-5 py-2 rounded-xl text-sm font-semibold bg-rose-500 hover:bg-rose-600 text-white transition-colors">Yes, Clear Everything</button>
          </div>
        </div>
      </Modal>
    </div>
  );

  // ── PREVIEW screen ───────────────────────────────────────
  if (previewRoutines.length > 0) return (
    <div>
      <PageHeader title="Auto-Schedule" sub="Review and apply the generated timetable" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          ["Entries Generated",  previewRoutines.length, "text-indigo-600", "bg-indigo-50 dark:bg-indigo-900/30"],
          ["Classes Covered",    [...new Set(previewRoutines.map(r => r.classId))].length, "text-violet-600", "bg-violet-50 dark:bg-violet-900/30"],
          ["Teachers Used",      [...new Set(previewRoutines.map(r => r.teacherId))].length, "text-emerald-600", "bg-emerald-50 dark:bg-emerald-900/30"],
          ["Warnings",           scheduleLog.length, scheduleLog.length ? "text-amber-600" : "text-gray-400", scheduleLog.length ? "bg-amber-50 dark:bg-amber-900/30" : "bg-gray-50 dark:bg-gray-800"],
        ].map(([l, v, tc, bg]) => (
          <div key={l} className={`${bg} rounded-2xl p-5 border border-gray-100 dark:border-gray-800`}>
            <div className={`text-2xl font-bold ${tc}`}>{v}</div>
            <div className="text-xs text-gray-500 mt-0.5">{l}</div>
          </div>
        ))}
      </div>

      {/* Per-section preview grids */}
      <div className="flex flex-col gap-6 mb-6">
        {allSections.map(sec => {
          const sr = previewRoutines.filter(r => Number(r.sectionId) === Number(sec.id));
          if (!sr.length) return null;
          return (
            <div key={sec.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                <div className="font-bold text-gray-900 dark:text-white">{sec.className} – Section {sec.name}</div>
                <span className="text-xs text-gray-400 bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded-lg">{sr.length} slots</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs min-w-[580px]">
                  <thead className="bg-gray-50 dark:bg-gray-800/40">
                    <tr>
                      <th className="px-4 py-2.5 text-left text-gray-400 font-semibold uppercase tracking-wide">Period</th>
                      {DAYS.slice(0, config.daysCount).map(d => <th key={d} className="px-3 py-2.5 text-gray-400 font-semibold uppercase tracking-wide">{d.slice(0,3)}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {sortedPeriods.map(p => {
                      const isTiffinBoundary = hasTiffin && p.number === config.tiffinAfterPeriod;
                      return (
                        <>
                          <tr key={p.id} className="border-t border-gray-50 dark:border-gray-800">
                            <td className="px-4 py-2 font-semibold text-gray-500 whitespace-nowrap">P{p.number} <span className="font-normal text-gray-300">{fmt12(p.start)}</span></td>
                            {DAYS.slice(0, config.daysCount).map(day => {
                              const e = sr.find(r => Number(r.periodId) === Number(p.id) && r.day === day);
                              if (!e) return <td key={day} className="px-2 py-2 text-center text-gray-200 dark:text-gray-700">–</td>;
                              const sub = subjects.find(s => s.id === e.subjectId);
                              const tch = teachers.find(t => t.id === e.teacherId);
                              return (
                                <td key={day} className="px-2 py-1.5">
                                  <div className={`rounded-lg px-2 py-1 ${!tch ? "ring-2 ring-rose-300 bg-rose-50 dark:bg-rose-900/20" : ""}`}
                                    style={tch ? { background: sub?.color + "22", borderLeft: `3px solid ${sub?.color}` } : {}}>
                                    {!tch ? (
                                      <><div className="font-bold truncate text-rose-500">{sub?.name || "?"}</div><div className="text-rose-400 text-[10px]">No teacher</div></>
                                    ) : (
                                      <><div className="font-bold truncate" style={{ color: sub?.color }}>{sub?.name || "?"}</div><div className="text-gray-400 truncate">{tch.name}</div></>
                                    )}
                                  </div>
                                </td>
                              );
                            })}
                          </tr>
                          {isTiffinBoundary && (
                            <tr key={`tiffin-${p.id}`}>
                              <td colSpan={config.daysCount + 1} className="px-4 py-1.5 bg-amber-50 dark:bg-amber-900/10 text-center">
                                <span className="text-[10px] font-bold text-amber-500 flex items-center justify-center gap-1">🍱 TIFFIN BREAK 🍱</span>
                              </td>
                            </tr>
                          )}
                        </>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      <PreviewTeacherPanel previewRoutines={previewRoutines} config={config} subjects={subjects} sections={sections} classes={classes} teachers={teachers} sortedPeriods={sortedPeriods} />

      <div className="mt-6 flex justify-between">
        <div className="flex gap-3">
          <Btn variant="secondary" onClick={reset}>← Back</Btn>
          <Btn variant="secondary" onClick={runGenerate} disabled={generating}>{generating ? "⏳" : "🔄"} Regenerate</Btn>
        </div>
        <Btn variant="success" className="px-8" onClick={applySchedule} disabled={applying}>✅ Apply to Timetable</Btn>
      </div>
    </div>
  );

  // ── MAIN CONFIG screen ───────────────────────────────────
  return (
    <div>
      <PageHeader title="🤖 Auto-Schedule" sub="Set weekly frequency and daily periods per subject, then generate" />
      <PrereqCheck teachers={teachers} subjects={subjects} sections={sections} periods={periods} />

      <SectionSelector sections={sections} classes={classes} selectedSectionId={selectedSectionId} setSelectedSectionId={setSelectedSectionId} />
      <GeneralSettings config={config} setConfig={setConfig} sortedPeriods={sortedPeriods} />
      <SubjectConfigTable
        targetClassIds={targetClassIds}
        targetSections={targetSections}
        classes={classes}
        subjects={subjects}
        teachers={teachers}
        config={config}
        classSubjects={classSubjects}
        updateCS={updateCS}
      />

      <div className="mt-6 flex justify-center gap-4">
        <Btn variant="gradient" className="px-16 py-3 text-base" disabled={generating || !prereqOk} onClick={runGenerate}>
          {generating ? "⏳ Generating..." : selectedSectionId === null ? "🚀 Generate Full Timetable" : "🚀 Generate Timetable"}
        </Btn>
        {routines.length > 0 && (
          <button onClick={() => setFormatModal(true)} className="px-5 py-3 rounded-xl text-sm font-semibold border-2 border-rose-200 dark:border-rose-800 text-rose-500 hover:bg-rose-50 transition-all">
            🗑️ Format All
          </button>
        )}
      </div>

      <Modal open={formatModal} onClose={() => setFormatModal(false)} title="Format All Timetable">
        <div className="flex flex-col gap-5">
          <div className="p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 rounded-xl text-sm text-rose-700 dark:text-rose-300">
            This will <strong>permanently delete all {routines.length} timetable entries</strong>. Cannot be undone.
          </div>
          <div className="flex justify-end gap-3">
            <Btn variant="secondary" onClick={() => setFormatModal(false)}>Cancel</Btn>
            <button onClick={formatAll} className="px-5 py-2 rounded-xl text-sm font-semibold bg-rose-500 hover:bg-rose-600 text-white transition-colors">Yes, Clear Everything</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}