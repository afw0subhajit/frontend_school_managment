import { useStore } from "./store";
import { PageHeader } from "./ui";

// ============================================================
// DASHBOARD PAGE
// ============================================================
export function Dashboard({ setPage }) {
  const { teachers, subjects, classes, sections, periods, routines } = useStore();

  const workload = teachers
    .map(t => ({ ...t, count: routines.filter(r => Number(r.teacherId) === Number(t.id)).length }))
    .sort((a, b) => b.count - a.count);

  const usage = subjects
    .map(s => ({ ...s, count: routines.filter(r => Number(r.subjectId) === Number(s.id)).length }))
    .sort((a, b) => b.count - a.count);

  const stats = [
    { l: "Teachers", v: teachers.length, i: "👤", c: "text-indigo-600",  bg: "bg-indigo-50 dark:bg-indigo-900/30" },
    { l: "Subjects", v: subjects.length, i: "📚", c: "text-violet-600",  bg: "bg-violet-50 dark:bg-violet-900/30" },
    { l: "Classes",  v: classes.length,  i: "🏫", c: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-900/30" },
    { l: "Sections", v: sections.length, i: "📋", c: "text-sky-600",     bg: "bg-sky-50 dark:bg-sky-900/30" },
    { l: "Periods",  v: periods.length,  i: "⏰", c: "text-amber-600",   bg: "bg-amber-50 dark:bg-amber-900/30" },
    { l: "Entries",  v: routines.length, i: "📅", c: "text-rose-600",    bg: "bg-rose-50 dark:bg-rose-900/30" },
  ];

  const prereqDone = subjects.length > 0 && teachers.length > 0 &&
    teachers.some(t => (t.subjectIds || []).length > 0) && sections.length > 0 && periods.length > 0;

  return (
    <div>
      <PageHeader title="Dashboard" sub="Overview of your school timetable" />

      {/* Hero CTA */}
      <div
        className="mb-8 bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-600 rounded-2xl p-6 text-white relative overflow-hidden cursor-pointer"
        onClick={() => setPage("auto")}
      >
        <div className="absolute -right-6 -top-6 w-40 h-40 bg-white/10 rounded-full" />
        <div className="absolute right-10 bottom-0 w-20 h-20 bg-white/10 rounded-full translate-y-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl font-bold">🤖 Auto-Schedule Generator</span>
            <span className="text-xs bg-white/20 px-2 py-0.5 rounded-lg font-bold uppercase tracking-wide">NEW</span>
          </div>
          <p className="text-indigo-200 text-sm mb-4 max-w-lg">Generate a complete, conflict-free timetable automatically.</p>
          <span className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-indigo-600 rounded-xl font-semibold text-sm hover:bg-indigo-50 transition-all">
            Launch Auto-Schedule →
          </span>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {stats.map(s => (
          <div key={s.l} className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center text-xl mb-3`}>{s.i}</div>
            <div className={`text-2xl font-bold ${s.c}`}>{s.v}</div>
            <div className="text-xs text-gray-400 mt-0.5">{s.l}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Teacher workload */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">👤 Teacher Workload</h3>
          {workload.length ? workload.map(t => {
            const max = workload[0]?.count || 1;
            return (
              <div key={t.id} className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-gray-800 flex items-center justify-center text-xs font-bold text-indigo-600">{t.name.charAt(0)}</div>
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t.name}</span>
                    <span className="text-xs text-gray-400">{t.count} periods</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(t.count / max) * 100}%` }} />
                  </div>
                </div>
              </div>
            );
          }) : <p className="text-sm text-gray-400">No data yet.</p>}
        </div>

        {/* Subject usage */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">📚 Subject Usage</h3>
          {usage.length ? usage.map(s => {
            const max = usage[0]?.count || 1;
            return (
              <div key={s.id} className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white" style={{ background: s.color }}>{s.code || s.name.charAt(0)}</div>
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{s.name}</span>
                    <span className="text-xs text-gray-400">{s.count} slots</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full">
                    <div className="h-full rounded-full" style={{ width: `${(s.count / max) * 100}%`, background: s.color }} />
                  </div>
                </div>
              </div>
            );
          }) : <p className="text-sm text-gray-400">No data yet.</p>}
        </div>

        {/* Setup checklist */}
        {!prereqDone && (
          <div className="lg:col-span-2 bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-6 border border-indigo-100 dark:border-gray-700">
            <h3 className="font-bold text-gray-900 dark:text-white mb-3">🚀 Setup Checklist</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                ["Add Subjects",   subjects.length > 0],
                ["Add Teachers",   teachers.length > 0],
                ["Map Subjects",   teachers.some(t => (t.subjectIds || []).length > 0)],
                ["Add Sections",   sections.length > 0],
                ["Add Periods",    periods.length > 0],
              ].map(([l, ok]) => (
                <div key={l} className={`flex items-center gap-2 text-xs p-2.5 rounded-xl ${ok ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400" : "bg-white dark:bg-gray-800 text-gray-400 border border-gray-100 dark:border-gray-700"}`}>
                  <span className={`w-5 h-5 rounded-lg flex items-center justify-center text-[10px] flex-shrink-0 ${ok ? "bg-emerald-500 text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-400"}`}>{ok ? "✓" : "○"}</span>
                  {l}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}