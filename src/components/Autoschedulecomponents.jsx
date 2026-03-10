import { useStore } from "./store";
import { fmt12 } from "./store";
import { Toggle } from "./ui";

// ============================================================
// SECTION SELECTOR
// ============================================================
export function SectionSelector({ sections, classes, selectedSectionId, setSelectedSectionId }) {
  return (
    <div className="mt-6 bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm">
      <h3 className="font-bold text-gray-900 dark:text-white mb-1">🎯 Target Sections</h3>
      <p className="text-xs text-gray-400 mb-4">Generate for all sections or pick one.</p>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setSelectedSectionId(null)}
          className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all flex items-center gap-1.5 ${selectedSectionId === null ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600" : "border-gray-100 dark:border-gray-700 text-gray-500 hover:border-indigo-300"}`}>
          🌐 All
          <span className={`text-xs px-1.5 py-0.5 rounded-md font-bold ${selectedSectionId === null ? "bg-indigo-500 text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-400"}`}>
            {sections.length}
          </span>
        </button>
        {classes.map(cls => {
          const clsSecs = sections.filter(s => Number(s.classId) === Number(cls.id));
          if (!clsSecs.length) return null;
          return (
            <div key={cls.id} className="flex items-center gap-1 flex-wrap">
              <span className="text-xs font-semibold text-gray-400 px-1">{cls.name}:</span>
              {clsSecs.map(sec => (
                <button key={sec.id} onClick={() => setSelectedSectionId(sec.id)}
                  className={`px-3 py-2 rounded-xl text-sm font-semibold border-2 transition-all ${selectedSectionId === sec.id ? "border-violet-500 bg-violet-50 dark:bg-violet-900/20 text-violet-600" : "border-gray-100 dark:border-gray-700 text-gray-500 hover:border-violet-300"}`}>
                  {sec.name}
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// GENERAL SETTINGS
// ============================================================
export function GeneralSettings({ config, setConfig, sortedPeriods }) {
  const hasTiffin = config.tiffinAfterPeriod > 0;
  const maxBefore = sortedPeriods.filter(p => config.tiffinAfterPeriod > 0 ? p.number <= config.tiffinAfterPeriod : true).length;
  const maxAfter  = sortedPeriods.filter(p => config.tiffinAfterPeriod > 0 && p.number > config.tiffinAfterPeriod).length;
  const selectedSectionId = null; // placeholder — passed from parent if needed

  return (
    <div className="mt-6 bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm">
      <h3 className="font-bold text-gray-900 dark:text-white mb-5">⚙️ General Settings</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

        {/* Working days */}
        <div>
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">Working Days / Week</label>
          <div className="flex gap-2">
            {[5, 6].map(n => (
              <button key={n} onClick={() => setConfig(c => ({ ...c, daysCount: n }))}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${config.daysCount === n ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600" : "border-gray-100 dark:border-gray-800 text-gray-500 hover:border-gray-200"}`}>
                {n} Days {n === 5 ? "(Mon–Fri)" : "(Mon–Sat)"}
              </button>
            ))}
          </div>
        </div>

        {/* Tiffin break */}
        <div>
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">🍱 Tiffin Break After Period</label>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setConfig(c => ({ ...c, tiffinAfterPeriod: 0 }))}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border-2 transition-all ${!hasTiffin ? "border-gray-400 bg-gray-100 dark:bg-gray-700 text-gray-700" : "border-gray-100 dark:border-gray-700 text-gray-400 hover:border-gray-300"}`}>
              No Break
            </button>
            {sortedPeriods.slice(0, -1).map(p => (
              <button key={p.id} onClick={() => setConfig(c => ({ ...c, tiffinAfterPeriod: p.number }))}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border-2 transition-all ${config.tiffinAfterPeriod === p.number ? "border-amber-400 bg-amber-50 dark:bg-amber-900/20 text-amber-700" : "border-gray-100 dark:border-gray-700 text-gray-500 hover:border-amber-300"}`}>
                After P{p.number} <span className="ml-1 text-[10px] opacity-60">{fmt12(p.start)}</span>
              </button>
            ))}
          </div>
          {hasTiffin && (
            <div className="mt-2 flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-sky-600 font-semibold">☀️ {maxBefore} before</span>
              <span className="text-gray-300">·</span>
              <span className="flex items-center gap-1 text-violet-600 font-semibold">🌙 {maxAfter} after</span>
            </div>
          )}
        </div>

        {/* Clear existing */}
        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
          <div>
            <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">Clear Existing Timetable</div>
            <div className="text-xs text-gray-400 mt-0.5">Replace all current entries</div>
          </div>
          <Toggle value={config.clearExisting} onChange={v => setConfig(c => ({ ...c, clearExisting: v }))} />
        </div>

        {/* Avoid same day subject */}
        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
          <div>
            <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">Avoid Same Subject Twice / Day</div>
            <div className="text-xs text-gray-400 mt-0.5">Skip if subject already placed that day</div>
          </div>
          <Toggle value={config.avoidSameDaySubject} onChange={v => setConfig(c => ({ ...c, avoidSameDaySubject: v }))} />
        </div>
      </div>
    </div>
  );
}

// ============================================================
// SUBJECT ROW (single subject inside config table)
// ============================================================
function SubjectRow({ sub, cs, classId, hasTiffin, totalPeriodsPerDay, activeDays, maxBefore, maxAfter, teachers, updateCS }) {
  const pd  = cs.periodsPerDay || 1;
  const dpw = cs.daysPerWeek ?? activeDays;
  const bf  = cs.beforeTiffin ?? Math.ceil(pd / 2);
  const af  = cs.afterTiffin  ?? Math.floor(pd / 2);
  const weeklyTotal = pd * dpw;
  const qualifiedTeachers = teachers.filter(t => (t.subjectIds || []).map(Number).includes(Number(sub.id)));
  const isAuto = !cs.teacherId || cs.teacherId === "auto";
  const isValid = cs.enabled && (isAuto ? qualifiedTeachers.length > 0 : !!teachers.find(t => t.id === cs.teacherId));
  const dayDots = Array.from({ length: activeDays }, (_, i) => i < dpw);

  return (
    <div className={`transition-colors ${cs.enabled ? "bg-white dark:bg-gray-900" : "bg-gray-50/60 dark:bg-gray-800/10"}`}>
      <div className="px-6 py-3 flex flex-wrap gap-x-4 gap-y-2 items-start">

        {/* Toggle + badge + name */}
        <div className={`flex items-center gap-2 min-w-[180px] flex-1 ${!cs.enabled ? "opacity-40" : ""}`}>
          <button onClick={() => updateCS(classId, sub.id, { enabled: !cs.enabled })}
            className={`w-8 h-4 rounded-full flex-shrink-0 transition-all relative ${cs.enabled ? "bg-indigo-500" : "bg-gray-200 dark:bg-gray-700"}`}>
            <span className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-all ${cs.enabled ? "left-4" : "left-0.5"}`} />
          </button>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0" style={{ background: sub.color }}>
            {sub.code || sub.name.charAt(0)}
          </div>
          <div>
            <div className="text-sm font-bold" style={{ color: cs.enabled ? sub.color : "#9ca3af" }}>{sub.name}</div>
            <div className="text-[10px] text-gray-400 mt-0.5">
              {qualifiedTeachers.length > 0
                ? <span className="text-emerald-600 font-semibold">{qualifiedTeachers.length} qualified</span>
                : <span className="text-rose-400 font-semibold">No qualified teacher</span>}
            </div>
          </div>
        </div>

        {/* Controls */}
        {cs.enabled && (
          <div className="flex items-center gap-4 flex-wrap">
            {/* Days/week */}
            <div className="flex flex-col items-center gap-1">
              <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wide">Days/Wk</span>
              <div className="flex items-center gap-1">
                <button onClick={() => updateCS(classId, sub.id, { daysPerWeek: dpw - 1 })} className="w-5 h-5 rounded bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 font-bold text-sm flex items-center justify-center hover:bg-indigo-200 transition-colors leading-none">−</button>
                <span className="w-5 text-center text-sm font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">{dpw}</span>
                <button onClick={() => updateCS(classId, sub.id, { daysPerWeek: dpw + 1 })} className="w-5 h-5 rounded bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 font-bold text-sm flex items-center justify-center hover:bg-indigo-200 transition-colors leading-none">+</button>
              </div>
              <div className="flex gap-0.5">
                {dayDots.map((active, i) => (
                  <div key={i} className={`w-2 h-2 rounded-full transition-all ${active ? "bg-indigo-400" : "bg-gray-200 dark:bg-gray-700"}`} />
                ))}
              </div>
            </div>

            {/* Per day */}
            <div className="flex flex-col items-center gap-1">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wide">Per Day</span>
              <div className="flex items-center gap-1">
                <button onClick={() => updateCS(classId, sub.id, { periodsPerDay: Math.max(1, pd - 1) })} className="w-5 h-5 rounded bg-gray-100 dark:bg-gray-700 text-gray-600 font-bold text-sm flex items-center justify-center hover:bg-gray-200 transition-colors leading-none">−</button>
                <span className="w-5 text-center text-sm font-bold text-gray-800 dark:text-white tabular-nums">{pd}</span>
                <button onClick={() => updateCS(classId, sub.id, { periodsPerDay: Math.min(totalPeriodsPerDay, pd + 1) })} className="w-5 h-5 rounded bg-gray-100 dark:bg-gray-700 text-gray-600 font-bold text-sm flex items-center justify-center hover:bg-gray-200 transition-colors leading-none">+</button>
              </div>
              <span className="text-[9px] text-gray-400">periods</span>
            </div>

            {/* Tiffin before */}
            {hasTiffin && (
              <div className="flex flex-col items-center gap-1">
                <span className="text-[9px] font-bold text-sky-400 uppercase tracking-wide">☀️ Before</span>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateCS(classId, sub.id, { beforeTiffin: bf - 1 })} className="w-5 h-5 rounded bg-sky-100 dark:bg-sky-900/30 text-sky-600 font-bold text-sm flex items-center justify-center hover:bg-sky-200 transition-colors leading-none">−</button>
                  <span className="w-5 text-center text-sm font-bold text-sky-700 dark:text-sky-300 tabular-nums">{bf}</span>
                  <button onClick={() => updateCS(classId, sub.id, { beforeTiffin: bf + 1 })} className="w-5 h-5 rounded bg-sky-100 dark:bg-sky-900/30 text-sky-600 font-bold text-sm flex items-center justify-center hover:bg-sky-200 transition-colors leading-none">+</button>
                </div>
                <span className="text-[9px] text-sky-400">periods</span>
              </div>
            )}

            {/* Tiffin after */}
            {hasTiffin && (
              <div className="flex flex-col items-center gap-1">
                <span className="text-[9px] font-bold text-violet-400 uppercase tracking-wide">🌙 After</span>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateCS(classId, sub.id, { afterTiffin: af - 1 })} className="w-5 h-5 rounded bg-violet-100 dark:bg-violet-900/30 text-violet-600 font-bold text-sm flex items-center justify-center hover:bg-violet-200 transition-colors leading-none">−</button>
                  <span className="w-5 text-center text-sm font-bold text-violet-700 dark:text-violet-300 tabular-nums">{af}</span>
                  <button onClick={() => updateCS(classId, sub.id, { afterTiffin: af + 1 })} className="w-5 h-5 rounded bg-violet-100 dark:bg-violet-900/30 text-violet-600 font-bold text-sm flex items-center justify-center hover:bg-violet-200 transition-colors leading-none">+</button>
                </div>
                <span className="text-[9px] text-violet-400">periods</span>
              </div>
            )}

            {/* Total/week */}
            <div className="flex flex-col items-center gap-1">
              <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-wide">Total/Wk</span>
              <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums leading-none">{weeklyTotal}</span>
              <span className="text-[9px] text-gray-400">slots</span>
            </div>
          </div>
        )}

        <div className="ml-auto flex items-center">
          {isValid ? <span className="text-emerald-500 text-sm font-bold">✓</span>
            : cs.enabled ? <span className="text-rose-400 text-sm font-bold" title="No qualified teacher">⚠</span>
              : null}
        </div>
      </div>

      {/* Teacher selector */}
      {cs.enabled && (
        <div className="px-6 pb-3">
          <div className="ml-10 flex flex-wrap gap-2 items-center">
            <select value={cs.teacherId || "auto"}
              onChange={e => updateCS(classId, sub.id, { teacherId: e.target.value })}
              className="text-[11px] rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-white px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-400 font-medium">
              <option value="auto">🤖 Auto-distribute ({qualifiedTeachers.length} qualified)</option>
              {qualifiedTeachers.length > 0 && (
                <optgroup label="✅ Override: Qualified teachers">
                  {qualifiedTeachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </optgroup>
              )}
              {teachers.filter(t => !(t.subjectIds || []).map(Number).includes(Number(sub.id))).length > 0 && (
                <optgroup label="Other teachers">
                  {teachers.filter(t => !(t.subjectIds || []).map(Number).includes(Number(sub.id))).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </optgroup>
              )}
            </select>

            {qualifiedTeachers.length > 0 ? (
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] text-gray-400 font-medium">Qualified:</span>
                {qualifiedTeachers.map(t => {
                  const isSelected = cs.teacherId === t.id;
                  return (
                    <button key={t.id}
                      onClick={() => updateCS(classId, sub.id, { teacherId: isSelected ? "auto" : t.id })}
                      className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all ${isSelected ? "border-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300" : "border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400"}`}>
                      <span className="w-4 h-4 rounded-md flex items-center justify-center text-[9px] font-bold text-white flex-shrink-0" style={{ background: isSelected ? "#6366f1" : "#10b981" }}>
                        {t.name.charAt(0)}
                      </span>
                      {t.name.split(" ")[0]}
                      {isSelected && <span className="ml-0.5 opacity-60">✓</span>}
                    </button>
                  );
                })}
              </div>
            ) : (
              <span className="text-[10px] text-rose-400 font-medium bg-rose-50 dark:bg-rose-900/20 px-2 py-1 rounded-lg border border-rose-200 dark:border-rose-800">
                ⚠ No qualified teacher — go to Teachers page to assign subjects
              </span>
            )}
          </div>

          {/* Tiffin mini-bar */}
          {hasTiffin && (
            <div className="flex items-center gap-2 mt-2 ml-10">
              <div className="w-32 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden flex">
                {pd > 0 && bf > 0 && <div className="h-full bg-sky-300 transition-all" style={{ width: `${(bf / pd) * 100}%`, borderRadius: af === 0 ? "9999px" : "9999px 0 0 9999px" }} />}
                {pd > 0 && af > 0 && <div className="h-full bg-violet-300 transition-all" style={{ width: `${(af / pd) * 100}%`, borderRadius: bf === 0 ? "9999px" : "0 9999px 9999px 0", marginLeft: bf > 0 ? 1 : 0 }} />}
              </div>
              <span className="text-[9px] text-gray-400 tabular-nums whitespace-nowrap">
                ☀️{bf} + 🌙{af} = {bf + af}
                {bf + af !== pd && <span className="text-rose-400 font-bold"> ≠{pd}</span>}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// SUBJECT CONFIG TABLE
// ============================================================
export function SubjectConfigTable({ targetClassIds, targetSections, classes, subjects, teachers, config, classSubjects, updateCS }) {
  const hasTiffin = config.tiffinAfterPeriod > 0;
  const activeDays = config.daysCount;
  // These come from the parent's sortedPeriods — passed as props
  const { periods } = useStore();
  const sortedPeriods = [...periods].sort((a, b) => a.number - b.number);
  const totalPeriodsPerDay = sortedPeriods.length;
  const maxBefore = hasTiffin ? sortedPeriods.filter(p => p.number <= config.tiffinAfterPeriod).length : totalPeriodsPerDay;
  const maxAfter  = hasTiffin ? sortedPeriods.filter(p => p.number > config.tiffinAfterPeriod).length  : 0;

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

  return (
    <div className="mt-6 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-start justify-between flex-wrap gap-3">
        <div>
          <h3 className="font-bold text-gray-900 dark:text-white">📋 Subject Schedule Configuration</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Set <span className="font-semibold text-indigo-500">days/week</span> and <span className="font-semibold text-indigo-500">periods/day</span> per subject.
            <span className="font-semibold text-emerald-500"> Total/week = days × periods</span>.
          </p>
        </div>
        <div className="flex gap-2 text-[10px] font-bold flex-wrap">
          <span className="px-2.5 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 border border-indigo-100 dark:border-indigo-800">📅 {activeDays} active days</span>
          <span className="px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-500 border border-gray-100 dark:border-gray-700">⏰ {totalPeriodsPerDay} slots/day</span>
          {hasTiffin && <>
            <span className="px-2.5 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-900/20 text-sky-600 border border-sky-100 dark:border-sky-800">☀️ {maxBefore} before</span>
            <span className="px-2.5 py-1.5 rounded-lg bg-violet-50 dark:bg-violet-900/20 text-violet-600 border border-violet-100 dark:border-violet-800">🌙 {maxAfter} after</span>
          </>}
        </div>
      </div>

      {targetClassIds.length === 0 && (
        <div className="py-10 text-center text-gray-400 text-sm">Select a section above to configure subjects.</div>
      )}

      {targetClassIds.map(classId => {
        const cls = classes.find(c => c.id === classId);
        const csMap = getCS(classId);
        const clsSections = targetSections.filter(s => Number(s.classId) === Number(classId));
        const enabledSubs = subjects.filter(s => csMap[s.id]?.enabled);
        const weeklyDemand = enabledSubs.reduce((sum, s) => {
          const cs = csMap[s.id];
          return sum + (cs?.periodsPerDay || 1) * (cs?.daysPerWeek ?? activeDays);
        }, 0);
        const weeklyCapacity = totalPeriodsPerDay * activeDays;
        const overloaded = weeklyDemand > weeklyCapacity;

        return (
          <div key={classId} className="border-b border-gray-50 dark:border-gray-800 last:border-b-0">
            {/* Class header */}
            <div className="px-6 py-3 bg-gray-50 dark:bg-gray-800/50 flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span>🏫</span>
                <span className="font-bold text-gray-800 dark:text-white text-sm">{cls?.name}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 font-semibold">{clsSections.length} section(s)</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 font-semibold">{enabledSubs.length}/{subjects.length} active</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">Weekly load:</span>
                <div className="w-28 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${overloaded ? "bg-rose-400" : "bg-emerald-400"}`}
                    style={{ width: `${weeklyCapacity > 0 ? Math.min(100, (weeklyDemand / weeklyCapacity) * 100) : 0}%` }} />
                </div>
                <span className={`text-xs font-bold tabular-nums ${overloaded ? "text-rose-500" : "text-emerald-600"}`}>
                  {weeklyDemand}/{weeklyCapacity}{overloaded ? " ⚠" : ""}
                </span>
              </div>
            </div>

            {/* Subject rows */}
            <div className="divide-y divide-gray-50 dark:divide-gray-800/40">
              {subjects.length === 0 && <div className="px-6 py-4 text-xs text-gray-400">No subjects.</div>}
              {subjects.map(sub => {
                const cs = csMap[sub.id] || { enabled: false, teacherId: "auto", periodsPerDay: 1, daysPerWeek: activeDays, beforeTiffin: 1, afterTiffin: 0 };
                return (
                  <SubjectRow
                    key={sub.id}
                    sub={sub} cs={cs} classId={classId}
                    hasTiffin={hasTiffin}
                    totalPeriodsPerDay={totalPeriodsPerDay}
                    activeDays={activeDays}
                    maxBefore={maxBefore}
                    maxAfter={maxAfter}
                    teachers={teachers}
                    updateCS={updateCS}
                  />
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}