import { useMemo } from "react";
import { useStore } from "./store";

// ============================================================
// HELPER — is a teacher busy at a slot
// Coerces all IDs to Number so int/string mismatches don't bite
// ============================================================
export function isTeacherBusy(routines, teacherId, day, periodId, excludeIds = []) {
  const tid = Number(teacherId);
  const pid = Number(periodId);
  return routines.some(
    r => Number(r.teacherId) === tid &&
      r.day === day &&
      Number(r.periodId) === pid &&
      !excludeIds.map(Number).includes(Number(r.id))
  );
}

// ============================================================
// TEACHER PICKER
// ============================================================
export function TeacherPicker({ subjectId, day, periodId, excludeIds = [], value, onChange }) {
  const { teachers, routines } = useStore();
  const sid = Number(subjectId);
  const val = Number(value);

  const list = useMemo(() => {
    const qualified = teachers.filter(t => (t.subjectIds || []).map(Number).includes(sid));
    const others    = teachers.filter(t => !(t.subjectIds || []).map(Number).includes(sid));

    const enrich = (arr, isQ) =>
      arr.map(t => ({
        ...t,
        isQualified: isQ,
        isBusy: isTeacherBusy(routines, t.id, day, periodId, excludeIds),
      }));

    const qFree = enrich(qualified, true).filter(t => !t.isBusy);
    const qBusy = enrich(qualified, true).filter(t =>  t.isBusy);
    const oFree = enrich(others,    false).filter(t => !t.isBusy);
    const oBusy = enrich(others,    false).filter(t =>  t.isBusy);

    return { qFree, qBusy, oFree, oBusy };
  }, [teachers, routines, sid, day, periodId, excludeIds]);

  const Row = ({ t }) => (
    <button
      type="button"
      disabled={t.isBusy}
      onClick={() => !t.isBusy && onChange(t.id)}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border-2 text-left transition-all
        ${val === Number(t.id)
          ? "border-indigo-400 bg-indigo-50 dark:bg-indigo-900/20"
          : t.isBusy
            ? "border-dashed border-gray-200 dark:border-gray-700 opacity-40 cursor-not-allowed"
            : "border-gray-100 dark:border-gray-700 hover:border-indigo-300 hover:bg-gray-50 dark:hover:bg-gray-800/60"
        }`}
    >
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0
        ${t.isBusy ? "bg-gray-100 dark:bg-gray-800 text-gray-400"
          : t.isQualified ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600"
            : "bg-gray-100 dark:bg-gray-800 text-gray-500"}`}>
        {t.name.charAt(0)}
      </div>
      <div className="flex-1 min-w-0">
        <div className={`text-sm font-semibold truncate ${t.isBusy ? "text-gray-400" : "text-gray-800 dark:text-white"}`}>
          {t.name}
        </div>
        <div className={`text-[10px] ${t.isBusy ? "text-rose-400" : t.isQualified ? "text-emerald-500" : "text-gray-400"}`}>
          {t.isBusy ? "⛔ Busy this slot" : t.isQualified ? "✅ Qualified & available" : "Available (not qualified for subject)"}
        </div>
      </div>
      {val === Number(t.id) && <span className="ml-auto text-[10px] font-bold text-indigo-500 flex-shrink-0">Selected ✓</span>}
    </button>
  );

  const Group = ({ label, teachers: list }) =>
    list.length === 0 ? null : (
      <div className="mb-2">
        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-1 mb-1.5">{label}</div>
        <div className="flex flex-col gap-1.5">
          {list.map(t => <Row key={t.id} t={t} />)}
        </div>
      </div>
    );

  const totalFree = list.qFree.length + list.oFree.length;

  return (
    <div>
      {totalFree === 0 && (
        <div className="mb-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 text-xs text-amber-700 dark:text-amber-400 font-medium">
          ⚠ No teachers are free at this slot. All qualified teachers are busy.
        </div>
      )}
      <Group label="✅ Qualified — available now"      teachers={list.qFree} />
      <Group label="⛔ Qualified — busy this slot"     teachers={list.qBusy} />
      <Group label="Free (not qualified for subject)"  teachers={list.oFree} />
      <Group label="Busy (not qualified)"              teachers={list.oBusy} />
    </div>
  );
}