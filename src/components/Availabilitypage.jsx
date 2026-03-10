import { useState, useMemo } from "react";
import { useStore } from "./store";
import { PageHeader, Empty } from "./ui";
import { TeacherCard } from "./TeacherAvailabilityPanel";
import { Modal, Btn } from "./ui";

const ALL_DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

// ============================================================
// AVAILABILITY PAGE
// ============================================================
export function AvailabilityPage({ toast }) {
  const { teachers, subjects, classes, sections, periods, routines, setRoutines } = useStore();

  const [resetModal,  setResetModal]  = useState(false);
  const [filter,      setFilter]      = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [daysCount,   setDaysCount]   = useState(6);

  const usedDays      = ALL_DAYS.slice(0, daysCount);
  const sortedPeriods = useMemo(() => [...periods].sort((a, b) => a.number - b.number), [periods]);
  const totalSlots    = sortedPeriods.length * usedDays.length;

  const teacherStats = useMemo(() => {
    return teachers.map(t => {
      const teacherEntries = routines.filter(r => Number(r.teacherId) === Number(t.id));
      const assignedCount  = teacherEntries.length;
      const freeCount      = totalSlots - assignedCount;

      const busyMap = {};
      for (const day of usedDays) busyMap[day] = new Set();
      for (const r of teacherEntries) {
        if (busyMap[r.day]) busyMap[r.day].add(r.periodId);
      }

      return {
        teacher: t, teacherEntries, assignedCount, freeCount, totalSlots, busyMap,
        assignedSubjectIds: [...new Set(teacherEntries.map(r => r.subjectId))],
        status: assignedCount === 0 ? "free" : freeCount === 0 ? "booked" : "partial",
      };
    });
  }, [teachers, routines, totalSlots, usedDays]);

  const summary = useMemo(() => ({
    free:    teacherStats.filter(s => s.status === "free").length,
    partial: teacherStats.filter(s => s.status === "partial").length,
    booked:  teacherStats.filter(s => s.status === "booked").length,
    total:   teachers.length,
  }), [teacherStats, teachers]);

  const filtered = useMemo(() =>
    teacherStats
      .filter(s => filter === "all" || s.status === filter)
      .filter(s => !searchQuery || s.teacher.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => a.assignedCount - b.assignedCount),
    [teacherStats, filter, searchQuery]);

  const handleReset = () => {
    setRoutines([]);
    setResetModal(false);
    toast("🗑️ All timetable entries cleared", "success");
  };

  if (!teachers.length) return (
    <div>
      <PageHeader title="Teacher Availability" sub="See who's free and who's booked across the week" />
      <Empty icon="👤" msg="No teachers added yet. Add teachers first." />
    </div>
  );

  return (
    <div>
      <PageHeader
        title="👨‍🏫 Teacher Availability"
        sub="Real-time view of teacher free/busy slots based on current timetable"
        action={
          <button onClick={() => setResetModal(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border-2 border-rose-200 dark:border-rose-800 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all">
            🗑️ Reset All Timetable
          </button>
        }
      />

      {/* Summary stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          ["Total Teachers",     summary.total,   "text-gray-700 dark:text-gray-200", "bg-gray-50 dark:bg-gray-800",          "border-gray-100 dark:border-gray-700"],
          ["Fully Free",         summary.free,    "text-emerald-600",                 "bg-emerald-50 dark:bg-emerald-900/30", "border-emerald-100 dark:border-emerald-800"],
          ["Partially Assigned", summary.partial, "text-sky-600",                     "bg-sky-50 dark:bg-sky-900/30",         "border-sky-100 dark:border-sky-800"],
          ["Fully Booked",       summary.booked,  "text-rose-500",                    "bg-rose-50 dark:bg-rose-900/30",       "border-rose-100 dark:border-rose-800"],
        ].map(([label, val, tc, bg, border]) => (
          <div key={label} className={`${bg} rounded-2xl p-5 border ${border}`}>
            <div className={`text-3xl font-bold ${tc}`}>{val}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Days selector */}
      <div className="mb-5 flex items-center gap-3 flex-wrap">
        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">View days:</span>
        {[5, 6].map(n => (
          <button key={n} onClick={() => setDaysCount(n)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border-2 transition-all ${daysCount === n ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600" : "border-gray-100 dark:border-gray-700 text-gray-500 hover:border-gray-200"}`}>
            {n === 5 ? "Mon–Fri" : "Mon–Sat"}
          </button>
        ))}
        <span className="text-[10px] text-gray-400 ml-1">{sortedPeriods.length} periods × {usedDays.length} days = {totalSlots} slots/teacher</span>
      </div>

      {/* Filter tabs + search */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
          {[["all","All",summary.total],["free","Free",summary.free],["partial","Partial",summary.partial],["booked","Booked",summary.booked]].map(([val, label, count]) => (
            <button key={val} onClick={() => setFilter(val)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${filter === val ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm" : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"}`}>
              {label}
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${filter === val ? "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600" : "bg-gray-200 dark:bg-gray-700 text-gray-400"}`}>{count}</span>
            </button>
          ))}
        </div>
        <input type="text" placeholder="Search teacher..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400 w-44" />
        {(filter !== "all" || searchQuery) && (
          <button onClick={() => { setFilter("all"); setSearchQuery(""); }} className="text-xs text-gray-400 hover:text-gray-600 px-2 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">Clear ✕</button>
        )}
        <span className="ml-auto text-xs text-gray-400">{filtered.length} teacher{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      {/* Teacher cards */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center text-gray-400 text-sm bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
          No teachers match your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(stat => (
            <TeacherCard key={stat.teacher.id} stat={stat} subjects={subjects} sortedPeriods={sortedPeriods} usedDays={usedDays} />
          ))}
        </div>
      )}

      {routines.length === 0 && (
        <div className="mt-6 p-5 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 text-sm text-indigo-700 dark:text-indigo-300 text-center">
          💡 No timetable entries yet — generate a schedule first to see availability here.
        </div>
      )}

      {/* Reset modal */}
      <Modal open={resetModal} onClose={() => setResetModal(false)} title="🗑️ Reset All Timetable">
        <div className="flex flex-col gap-5">
          <div className="p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 rounded-xl text-sm text-rose-700 dark:text-rose-300">
            This will <strong>permanently delete all {routines.length} timetable entries</strong>. Cannot be undone.
          </div>
          <div className="flex justify-end gap-3">
            <Btn variant="secondary" onClick={() => setResetModal(false)}>Cancel</Btn>
            <button onClick={handleReset} className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-rose-500 hover:bg-rose-600 text-white transition-colors">🗑️ Yes, Reset Everything</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}