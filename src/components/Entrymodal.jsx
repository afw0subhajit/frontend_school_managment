import { useState, useMemo } from "react";
import { useStore, fmt12, DAYS } from "./store";
import { Modal, Btn, Sel } from "./ui";
import { isTeacherBusy } from "./TeacherPicker";

// ============================================================
// ENTRY MODAL  — Add / Edit / Replace timetable entries
//
// prefill shapes:
//   blank slot click : { periodId, day, classId?, sectionId? }
//   drag onto empty  : { subjectId, periodId, day, classId?, sectionId? }
//   drag onto filled : { subjectId, periodId, day, classId?, sectionId?,
//                        replacingIds: [routineId, ...] }
//   click to edit    : { routineId }
// ============================================================
export function EntryModal({ open, onClose, toast, prefill }) {
  const {
    teachers, subjects, classes, sections, periods, routines,
    addRoutine, updateRoutine, deleteRoutine,
  } = useStore();

  const isEdit   = !!prefill?.routineId;
  const existing = isEdit ? routines.find(r => Number(r.id) === Number(prefill.routineId)) : null;

  const [subjectId, setSubjectId] = useState(Number(prefill?.subjectId || existing?.subjectId) || "");
  const [teacherId, setTeacherId] = useState(Number(existing?.teacherId) || "");
  const [classId,   setClassId]   = useState(Number(prefill?.classId   || existing?.classId)   || "");
  const [sectionId, setSectionId] = useState(Number(prefill?.sectionId || existing?.sectionId) || "");
  const [day,       setDay]       = useState(prefill?.day    || existing?.day    || "");
  const [periodId,  setPeriodId]  = useState(Number(prefill?.periodId  || existing?.periodId)  || "");
  const [saving,    setSaving]    = useState(false);

  // IDs of routines this operation will replace/remove
  const replacingIds = useMemo(() => {
    const ids = prefill?.replacingIds ? [...prefill.replacingIds].map(Number) : [];
    if (isEdit && prefill?.routineId) ids.push(Number(prefill.routineId));
    return ids;
  }, [prefill, isEdit]);

  // ── Derived data ──────────────────────────────────────────
  const filteredSections = sections.filter(s => Number(s.classId) === Number(classId));
  const sortedPeriods    = useMemo(() => [...periods].sort((a, b) => a.number - b.number), [periods]);
  const period           = periods.find(p => Number(p.id) === Number(periodId));

  // Existing occupant at target slot — the routine that will be REPLACED
  // For edit: excludes the routine being edited (replacingIds)
  // For new:  finds ANY existing routine at that exact slot
  const slotOccupant = useMemo(() => {
    if (!day || !periodId || !classId || !sectionId) return null;
    return routines.find(r =>
      r.day === day &&
      Number(r.periodId)  === Number(periodId)  &&
      Number(r.classId)   === Number(classId)   &&
      Number(r.sectionId) === Number(sectionId) &&
      !replacingIds.includes(Number(r.id))
    ) || null;
  }, [routines, day, periodId, classId, sectionId, replacingIds]);

  const occupantSub = slotOccupant ? subjects.find(s => Number(s.id) === Number(slotOccupant.subjectId)) : null;
  const occupantTch = slotOccupant ? teachers.find(t => Number(t.id) === Number(slotOccupant.teacherId)) : null;

  // ── Teacher availability analysis ─────────────────────────
  const teacherAnalysis = useMemo(() => {
    if (!subjectId || !day || !periodId) return null;
    const nsid = Number(subjectId);
    const npid = Number(periodId);

    return teachers.map(t => {
      const isQualified = (t.subjectIds || []).map(Number).includes(nsid);
      const isBusy      = isTeacherBusy(routines, t.id, day, npid, replacingIds);

      // What is this teacher doing at this slot (if busy)?
      const conflictRoutine = !isBusy ? null : routines.find(r =>
        Number(r.teacherId) === Number(t.id) &&
        r.day === day &&
        Number(r.periodId) === npid &&
        !replacingIds.includes(Number(r.id))
      );
      const conflictSub = conflictRoutine ? subjects.find(s => Number(s.id) === Number(conflictRoutine.subjectId)) : null;
      const conflictSec = conflictRoutine ? sections.find(s => Number(s.id) === Number(conflictRoutine.sectionId)) : null;
      const conflictCls = conflictRoutine ? classes.find(c => Number(c.id) === Number(conflictRoutine.classId))   : null;

      return { teacher: t, isQualified, isBusy, conflictRoutine, conflictSub, conflictSec, conflictCls };
    }).sort((a, b) => {
      // Sort: qualified+free > qualified+busy > unqualified+free > unqualified+busy
      const score = (x) => (x.isQualified ? 0 : 2) + (x.isBusy ? 1 : 0);
      return score(a) - score(b);
    });
  }, [teachers, routines, subjects, sections, classes, subjectId, day, periodId, replacingIds]);

  const freeQualified = teacherAnalysis?.filter(x => x.isQualified && !x.isBusy) ?? [];
  const busyQualified = teacherAnalysis?.filter(x => x.isQualified &&  x.isBusy) ?? [];

  // ── Subject change handler ─────────────────────────────────
  const handleSubjectChange = (sid) => {
    const nsid = Number(sid);
    setSubjectId(nsid);
    // Clear teacher if no longer qualified for new subject
    if (teacherId) {
      const cur = teachers.find(t => Number(t.id) === Number(teacherId));
      if (cur && !(cur.subjectIds || []).map(Number).includes(nsid)) setTeacherId("");
    }
  };

  // ── Duplicate check ───────────────────────────────────────
  const teacherConflict = useMemo(() => {
    if (!teacherId || !day || !periodId) return null;
    return isTeacherBusy(routines, teacherId, day, periodId, replacingIds);
  }, [routines, teacherId, day, periodId, replacingIds]);

  const sectionConflict = useMemo(() => {
    if (!classId || !sectionId || !day || !periodId) return null;
    return routines.find(r =>
      Number(r.classId)   === Number(classId)   &&
      Number(r.sectionId) === Number(sectionId) &&
      r.day === day &&
      Number(r.periodId)  === Number(periodId)  &&
      !replacingIds.includes(Number(r.id))
    ) || null;
  }, [routines, classId, sectionId, day, periodId, replacingIds]);

  // ── Save ──────────────────────────────────────────────────
  const canSave = !!(subjectId && teacherId && classId && sectionId && day && periodId && !teacherConflict);

  const save = async () => {
    if (!subjectId || !teacherId || !classId || !sectionId || !day || !periodId) {
      toast("All fields are required", "error"); return;
    }
    const teacher = teachers.find(t => Number(t.id) === Number(teacherId));
    if (!(teacher?.subjectIds || []).map(Number).includes(Number(subjectId))) {
      toast("This teacher is not qualified for the selected subject!", "error"); return;
    }
    if (teacherConflict) {
      toast("This teacher is already assigned at this slot — pick another!", "error"); return;
    }
    setSaving(true);
    try {
      // Delete occupants being replaced
      // Collect ALL routines that must be removed before inserting:
      // 1. replacingIds from drag-drop (except the one being edited)
      // 2. slotOccupant — anything already in this exact section/day/period slot
      // 3. sectionConflict — same as slotOccupant but kept as separate guard
      const conflictIds = new Set([
        ...replacingIds.filter(id => id !== Number(prefill?.routineId)).map(Number),
        ...(slotOccupant   ? [Number(slotOccupant.id)]   : []),
        ...(sectionConflict ? [Number(sectionConflict.id)] : []),
      ]);
      for (const id of conflictIds) await deleteRoutine(id);

      if (isEdit) {
        await updateRoutine(prefill.routineId, { subjectId, teacherId, classId, sectionId, day, periodId });
        toast("✅ Entry updated");
      } else {
        await addRoutine({ subjectId, teacherId, classId, sectionId, day, periodId });
        toast("✅ Entry added");
      }
      onClose();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const cls = classes.find(c => Number(c.id) === Number(classId));
  const sec = sections.find(s => Number(s.id) === Number(sectionId));
  const selectedTeacher = teachers.find(t => Number(t.id) === Number(teacherId));

  return (
    <Modal open={open} onClose={onClose} size="lg"
      title={isEdit ? "✏️ Edit Entry" : slotOccupant ? "🔄 Replace Entry" : "➕ Assign Slot"}>
      <div className="flex flex-col gap-4">

        {/* ── Slot context banner ── */}
        {(day || periodId || classId) && (
          <div className="flex flex-wrap items-center gap-2 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800/60 text-xs text-gray-500 font-medium">
            {day     && <span>📅 <strong className="text-gray-700 dark:text-gray-300">{day}</strong></span>}
            {period  && <><span className="text-gray-300">·</span><span>⏰ <strong className="text-gray-700 dark:text-gray-300">P{period.number} · {fmt12(period.start)}–{fmt12(period.end)}</strong></span></>}
            {cls && sec && <><span className="text-gray-300">·</span><span>🏫 <strong className="text-gray-700 dark:text-gray-300">{cls.name} – {sec.name}</strong></span></>}
          </div>
        )}

        {/* ── Occupied slot warning ── */}
        {slotOccupant && occupantSub && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 text-xs">
            <div className="font-bold text-amber-700 dark:text-amber-400 mb-2">⚠️ Slot occupied — saving will replace:</div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-white font-semibold" style={{ background: occupantSub.color }}>
                {occupantSub.name}
              </span>
              <span className="text-amber-700 dark:text-amber-400">by <strong>{occupantTch?.name ?? "Unknown"}</strong></span>
              <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-600 font-bold">will be removed</span>
            </div>
          </div>
        )}

        {/* ── Subject ── */}
        <Sel label="Subject *" value={subjectId} onChange={e => handleSubjectChange(Number(e.target.value))}>
          <option value="">Select subject</option>
          {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Sel>

        {/* ── Class + Section ── */}
        <div className="grid grid-cols-2 gap-3">
          <Sel label="Class *" value={classId} onChange={e => { setClassId(Number(e.target.value)); setSectionId(""); }}>
            <option value="">Select class</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Sel>
          <Sel label="Section *" value={sectionId} onChange={e => setSectionId(Number(e.target.value))}>
            <option value="">Select section</option>
            {filteredSections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Sel>
        </div>

        {/* Section conflict warning */}
        {sectionConflict && (() => {
          const sc_sub = subjects.find(s => Number(s.id) === Number(sectionConflict.subjectId));
          const sc_tch = teachers.find(t => Number(t.id) === Number(sectionConflict.teacherId));
          return (
            <div className="px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 text-xs text-amber-700 dark:text-amber-300">
              🔄 <strong>{cls?.name} – {sec?.name}</strong> already has <strong style={{ color: sc_sub?.color }}>{sc_sub?.name}</strong> by <strong>{sc_tch?.name}</strong> at this slot — it will be <strong>replaced</strong> when you save.
            </div>
          );
        })()}

        {/* ── Day + Period ── */}
        <div className="grid grid-cols-2 gap-3">
          <Sel label="Day *" value={day} onChange={e => setDay(e.target.value)}>
            <option value="">Select day</option>
            {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
          </Sel>
          <Sel label="Period *" value={periodId} onChange={e => setPeriodId(Number(e.target.value))}>
            <option value="">Select period</option>
            {sortedPeriods.map(p => <option key={p.id} value={p.id}>P{p.number} · {fmt12(p.start)}–{fmt12(p.end)}</option>)}
          </Sel>
        </div>

        {/* ── Teacher picker with conflict analysis ── */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              Teacher *
            </span>
            {subjectId && day && periodId && (
              <span className="text-[10px] text-gray-400">
                {freeQualified.length} qualified & free · {busyQualified.length} qualified but busy
              </span>
            )}
          </div>

          {subjectId && day && periodId ? (
            <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">

              {/* Teacher conflict warning */}
              {teacherConflict && selectedTeacher && (
                <div className="px-3 py-2 bg-rose-50 dark:bg-rose-900/20 border-b border-rose-200 dark:border-rose-700 text-xs text-rose-700 dark:text-rose-300 font-medium flex items-center gap-2">
                  🚫 <strong>{selectedTeacher.name}</strong> is already booked at {day} P{period?.number}. Select a different teacher.
                </div>
              )}

              {/* No qualified teachers warning */}
              {freeQualified.length === 0 && (
                <div className="px-3 py-2 bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-700 text-xs text-amber-700 dark:text-amber-300 font-medium">
                  ⚠️ No qualified teachers are free at this slot. You can still assign a busy teacher but they will have a conflict.
                </div>
              )}

              {/* Teacher list */}
              <div className="max-h-56 overflow-y-auto divide-y divide-gray-50 dark:divide-gray-800">
                {teacherAnalysis?.map(({ teacher: t, isQualified, isBusy, conflictSub, conflictCls, conflictSec }) => {
                  const isSelected = Number(teacherId) === Number(t.id);
                  const isBlocked  = isBusy && !isSelected; // busy and not current selection

                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        if (isBusy) {
                          // Warn but allow — user may intentionally want to see the conflict
                          toast(`⚠️ ${t.name} is busy at this slot — conflict will occur!`, "warn");
                        }
                        setTeacherId(Number(t.id));
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-all
                        ${isSelected
                          ? "bg-indigo-50 dark:bg-indigo-900/20"
                          : isBusy
                            ? "bg-rose-50/30 dark:bg-rose-900/10 opacity-60 hover:opacity-80"
                            : "hover:bg-gray-50 dark:hover:bg-gray-800/50"
                        }`}
                    >
                      {/* Avatar */}
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0
                        ${isSelected    ? "bg-indigo-500 text-white"
                          : isBusy      ? "bg-rose-100 dark:bg-rose-900/30 text-rose-400"
                          : isQualified ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600"
                                        : "bg-gray-100 dark:bg-gray-800 text-gray-500"}`}>
                        {t.name.charAt(0)}
                      </div>

                      {/* Name + status */}
                      <div className="flex-1 min-w-0">
                        <div className={`text-sm font-semibold truncate
                          ${isSelected ? "text-indigo-700 dark:text-indigo-300"
                            : isBusy   ? "text-rose-500"
                                       : "text-gray-800 dark:text-white"}`}>
                          {t.name}
                        </div>
                        <div className={`text-[10px] truncate
                          ${isBusy      ? "text-rose-400"
                            : isQualified ? "text-emerald-500"
                                          : "text-gray-400"}`}>
                          {isBusy
                            ? `⛔ Busy — teaching ${conflictSub?.name ?? "?"} in ${conflictCls?.name ?? ""} ${conflictSec?.name ?? ""}`
                            : isQualified
                              ? "✅ Qualified & available"
                              : "Available (not qualified for this subject)"}
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
                        {isSelected && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600">Selected ✓</span>}
                        {isBusy     && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-500">Conflict ⚠</span>}
                        {!isBusy && isQualified && !isSelected && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600">Free ✓</span>}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Selected teacher footer */}
              {selectedTeacher && (
                <div className={`px-3 py-2 border-t flex items-center gap-2
                  ${teacherConflict
                    ? "bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-700"
                    : "bg-indigo-50 dark:bg-indigo-900/20 border-gray-100 dark:border-gray-800"}`}>
                  <div className="w-5 h-5 rounded-md bg-indigo-500 text-white text-[9px] font-bold flex items-center justify-center">
                    {selectedTeacher.name.charAt(0)}
                  </div>
                  <span className={`text-xs font-semibold ${teacherConflict ? "text-rose-600 dark:text-rose-300" : "text-indigo-700 dark:text-indigo-300"}`}>
                    {selectedTeacher.name} {teacherConflict ? "— ⚠️ has a conflict!" : "— selected"}
                  </span>
                  <button onClick={() => setTeacherId("")} className="ml-auto text-[10px] text-gray-400 hover:text-rose-500 transition-colors">
                    ✕ clear
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800 text-xs text-gray-400 text-center border border-dashed border-gray-200 dark:border-gray-700">
              Select subject, day, and period first to see teacher availability
            </div>
          )}
        </div>

        {/* ── Actions ── */}
        <div className="flex items-center justify-between gap-3 pt-1 border-t border-gray-100 dark:border-gray-800">
          {isEdit && (
            <button
              onClick={async () => {
                try { await deleteRoutine(prefill.routineId); toast("Entry removed"); onClose(); }
                catch(e) { toast(e.message, "error"); }
              }}
              className="text-xs text-rose-400 hover:text-rose-600 font-medium px-3 py-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all"
            >
              🗑 Remove entry
            </button>
          )}
          <div className="flex gap-3 ml-auto">
            <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
            <Btn onClick={save} disabled={!canSave || saving}>
              {saving
                ? "Saving..."
                : teacherConflict
                  ? "⚠️ Conflict — fix teacher"
                  : isEdit
                    ? (slotOccupant ? "🔄 Replace & Save" : "Save Changes")
                    : (slotOccupant ? "🔄 Replace & Add" : "Add Entry")}
            </Btn>
          </div>
        </div>
      </div>
    </Modal>
  );
}