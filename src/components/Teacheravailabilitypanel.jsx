import { useState } from "react";
import { fmt12 } from "./store";

// ============================================================
// CONSTANTS (local — no store import needed)
// ============================================================
const DAY_SHORT_MAP = { Monday:"Mon", Tuesday:"Tue", Wednesday:"Wed", Thursday:"Thu", Friday:"Fri", Saturday:"Sat" };

// ============================================================
// LOAD BAR
// ============================================================
export function LoadBar({ value, max, color = "bg-indigo-400" }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[10px] text-gray-400 tabular-nums w-14 text-right">{value}/{max} ({pct}%)</span>
    </div>
  );
}

// ============================================================
// STATUS BADGE
// ============================================================
export function StatusBadge({ free, total }) {
  if (free === total) return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600">✅ Fully Free</span>;
  if (free === 0)     return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-500">🔴 Fully Booked</span>;
  return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-100 dark:bg-sky-900/30 text-sky-600">{free} free slot{free !== 1 ? "s" : ""}</span>;
}

// ============================================================
// WEEK GRID  (days × periods heatmap)
// ============================================================
export function WeekGrid({ busyMap, sortedPeriods, usedDays, subjects, teacherEntries }) {
  return (
    <div className="overflow-x-auto mt-2">
      <table className="text-[9px] border-separate border-spacing-0.5">
        <thead>
          <tr>
            <th className="w-7" />
            {usedDays.map(d => (
              <th key={d} className="px-1 py-0.5 text-gray-400 font-bold uppercase rounded bg-gray-50 dark:bg-gray-800 min-w-[28px] text-center">
                {DAY_SHORT_MAP[d]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedPeriods.map(p => (
            <tr key={p.id}>
              <td className="text-gray-400 font-semibold pr-1 text-right whitespace-nowrap">P{p.number}</td>
              {usedDays.map(day => {
                const busy  = busyMap[day]?.has(p.id);
                const entry = busy ? teacherEntries.find(r => r.day === day && Number(r.periodId) === Number(p.id)) : null;
                const sub   = entry ? subjects.find(s => s.id === entry.subjectId) : null;
                return (
                  <td key={day} title={busy && sub ? sub.name : `Free — ${day} P${p.number} (${fmt12(p.start)})`}>
                    <div
                      className={`w-7 h-5 rounded flex items-center justify-center font-bold transition-all ${busy ? "text-white text-[8px]" : "bg-emerald-100 dark:bg-emerald-900/20 text-emerald-500 text-[9px]"}`}
                      style={busy && sub ? { background: sub.color } : {}}
                    >
                      {busy && sub ? (sub.code || sub.name.charAt(0)) : "✓"}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ============================================================
// TEACHER CARD  (expandable, used in AvailabilityPage)
// ============================================================
export function TeacherCard({ stat, subjects, sortedPeriods, usedDays }) {
  const [expanded, setExpanded] = useState(false);
  const { teacher: t, assignedCount, freeCount, totalSlots, assignedSubjectIds, busyMap, teacherEntries } = stat;

  const isFullyFree   = assignedCount === 0;
  const isFullyBooked = freeCount === 0 && assignedCount > 0;
  const loadColor     = isFullyBooked ? "bg-rose-400" : assignedCount / totalSlots > 0.6 ? "bg-amber-400" : "bg-indigo-400";
  const avatarClass   = isFullyFree
    ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600"
    : isFullyBooked
      ? "bg-rose-100 dark:bg-rose-900/30 text-rose-500"
      : "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600";

  return (
    <div className={`bg-white dark:bg-gray-900 rounded-2xl border shadow-sm transition-all overflow-hidden ${isFullyFree ? "border-emerald-100 dark:border-emerald-900/50" : isFullyBooked ? "border-rose-100 dark:border-rose-900/50" : "border-gray-100 dark:border-gray-800"}`}>
      <div className="p-4 flex items-start gap-3">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-base flex-shrink-0 ${avatarClass}`}>
          {t.name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="font-bold text-sm text-gray-900 dark:text-white truncate">{t.name}</span>
            <StatusBadge free={freeCount} total={totalSlots} />
          </div>
          {t.email && <div className="text-[10px] text-gray-400 mb-2">{t.email}</div>}
          <LoadBar value={assignedCount} max={totalSlots} color={loadColor} />
          {assignedSubjectIds.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {assignedSubjectIds.map(sid => {
                const sub = subjects.find(s => s.id === sid);
                return sub ? (
                  <span key={sid} className="text-[10px] px-1.5 py-0.5 rounded-md text-white font-semibold" style={{ background: sub.color }}>
                    {sub.name}
                  </span>
                ) : null;
              })}
            </div>
          )}
          {isFullyFree && (
            <div className="mt-2 text-[10px] text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded-lg inline-block">
              💡 No classes assigned — fully available all week
            </div>
          )}
        </div>
        <button
          onClick={() => setExpanded(e => !e)}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all flex-shrink-0 text-xs font-bold"
        >
          {expanded ? "▲" : "▼"}
        </button>
      </div>

      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-50 dark:border-gray-800 pt-3">
          <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">Weekly Schedule Grid</div>
          <WeekGrid busyMap={busyMap} sortedPeriods={sortedPeriods} usedDays={usedDays} subjects={subjects} teacherEntries={teacherEntries} />
          {freeCount > 0 && (
            <div className="mt-3">
              <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1.5">Free Slots</div>
              <div className="flex flex-wrap gap-1">
                {usedDays.flatMap(day =>
                  sortedPeriods
                    .filter(p => !busyMap[day]?.has(p.id))
                    .map(p => (
                      <span key={`${day}-${p.id}`} className="text-[10px] px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800 font-medium">
                        {DAY_SHORT_MAP[day]} P{p.number}
                        <span className="opacity-60 ml-0.5">{fmt12(p.start)}</span>
                      </span>
                    ))
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}