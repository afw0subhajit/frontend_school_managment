// ============================================================
// SHARED UI PRIMITIVES
// Import from here — never duplicate these across pages.
// ============================================================

export function Modal({ open, onClose, title, children, size = "md" }) {
  if (!open) return null;
  const sizes = { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-4xl" };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className={`relative w-full ${sizes[size]} bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">✕</button>
        </div>
        <div className="p-6 overflow-y-auto max-h-[80vh]">{children}</div>
      </div>
    </div>
  );
}

export function Inp({ label, ...p }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">{label}</label>}
      <input
        {...p}
        className={`w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${p.className || ""}`}
      />
    </div>
  );
}

export function Sel({ label, children, ...p }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">{label}</label>}
      <select
        {...p}
        className={`w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${p.className || ""}`}
      >
        {children}
      </select>
    </div>
  );
}

export function Btn({ variant = "primary", children, className = "", ...p }) {
  const variants = {
    primary:   "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 dark:shadow-none",
    secondary: "bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300",
    danger:    "bg-rose-500 hover:bg-rose-600 text-white",
    success:   "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-200 dark:shadow-none",
    ghost:     "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400",
    gradient:  "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white shadow-lg shadow-indigo-200 dark:shadow-none",
  };
  return (
    <button
      {...p}
      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Toggle({ value, onChange }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className={`w-12 h-6 rounded-full transition-all relative flex-shrink-0 ${value ? "bg-indigo-500" : "bg-gray-200 dark:bg-gray-700"}`}
    >
      <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all shadow ${value ? "left-6" : "left-0.5"}`} />
    </button>
  );
}

export function PageHeader({ title, sub, action }) {
  return (
    <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">{title}</h1>
        {sub && <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{sub}</p>}
      </div>
      {action && <div className="flex gap-2 flex-wrap flex-shrink-0">{action}</div>}
    </div>
  );
}

export function Empty({ icon, msg }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <p className="text-sm text-gray-400 max-w-xs">{msg}</p>
    </div>
  );
}

export function PrereqCheck({ teachers, subjects, sections, periods }) {
  const checks = [
    { label: "Subjects",        ok: subjects.length > 0 },
    { label: "Teachers",        ok: teachers.length > 0 },
    { label: "Teacher→Subject", ok: teachers.some(t => (t.subjectIds || []).length > 0) },
    { label: "Sections",        ok: sections.length > 0 },
    { label: "Periods",         ok: periods.length > 0 },
  ];
  const allOk = checks.every(c => c.ok);
  return (
    <div className={`rounded-2xl p-4 border ${allOk ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800" : "bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-800"}`}>
      <div className={`text-sm font-semibold mb-3 ${allOk ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"}`}>
        {allOk ? "✅ All prerequisites met — ready to generate!" : "⚠️ Complete setup before generating"}
      </div>
      <div className="flex flex-wrap gap-3">
        {checks.map(c => (
          <div key={c.label} className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg ${c.ok ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400" : "bg-white dark:bg-gray-800 text-gray-400 border border-gray-200 dark:border-gray-700"}`}>
            <span>{c.ok ? "✓" : "○"}</span>{c.label}
          </div>
        ))}
      </div>
    </div>
  );
}