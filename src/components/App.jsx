import { useState, useEffect, useCallback } from "react";
import { useStore } from "./store";
import { Dashboard }          from "./Dashboard";
import { AutoSchedulePage }   from "./AutoSchedulePage";
import { TimetablePage }      from "./TimetablePage";
import { TeachersPage, SubjectsPage, ClassesPage } from "./CrudPages";
import { PeriodsPage }        from "./PeriodsPage";
import { AvailabilityPage }   from "./AvailabilityPage";

// ============================================================
// NAV CONFIG — add new pages here only
// ============================================================
const NAV = [
  { id: "dashboard",     l: "Dashboard",     i: "⊞" },
  { id: "auto",          l: "Auto-Schedule", i: "🤖", badge: "NEW" },
  { id: "timetable",     l: "Timetable",     i: "▦" },
  { id: "availability",  l: "Availability",  i: "📊" },
  { id: "teachers",      l: "Teachers",      i: "👤" },
  { id: "subjects",      l: "Subjects",      i: "📚" },
  { id: "classes",       l: "Classes",       i: "🏫" },
  { id: "periods",       l: "Periods",       i: "⏰" },
];

// ============================================================
// PAGE ROUTER
// To add a new page: import it, add a NAV entry, add a case here.
// ============================================================
function renderPage(page, props) {
  switch (page) {
    case "dashboard":    return <Dashboard    {...props} />;
    case "auto":         return <AutoSchedulePage {...props} />;
    case "timetable":    return <TimetablePage    {...props} />;
    case "availability": return <AvailabilityPage {...props} />;
    case "teachers":     return <TeachersPage     {...props} />;
    case "subjects":     return <SubjectsPage     {...props} />;
    case "classes":      return <ClassesPage      {...props} />;
    case "periods":      return <PeriodsPage      {...props} />;
    default:             return <Dashboard        {...props} />;
  }
}

// ============================================================
// APP SHELL
// ============================================================
export default function App() {
  const [dark,    setDark]    = useState(() => localStorage.getItem("tt-dark") === "true");
  const [sidebar, setSidebar] = useState(true);
  const [page,    setPage]    = useState("dashboard");
  const [toasts,  setToasts]  = useState([]);
  const { bootstrap, loading, error } = useStore();

  // Load all data from API on mount
  useEffect(() => { bootstrap(); }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("tt-dark", dark);
  }, [dark]);

  const toast = useCallback((msg, type = "success") => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 4000);
  }, []);

  const pageProps = { toast, setPage };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500 text-sm font-medium">Loading SchoolSync...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
      <div className="text-center max-w-sm">
        <div className="text-4xl mb-4">⚠️</div>
        <p className="text-gray-800 dark:text-white font-semibold mb-2">Could not connect to server</p>
        <p className="text-gray-400 text-sm mb-4">{error}</p>
        <button onClick={bootstrap} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors">
          Retry
        </button>
      </div>
    </div>
  );

  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen flex bg-gray-50 dark:bg-gray-950 transition-colors duration-300">

        {/* ── Sidebar ── */}
        <aside className={`flex-shrink-0 transition-all duration-300 ${sidebar ? "w-56" : "w-16"} bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 flex flex-col shadow-sm z-20`}>
          <div className={`h-16 flex items-center ${sidebar ? "px-5 gap-3" : "justify-center"} border-b border-gray-100 dark:border-gray-800`}>
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">S</div>
            {sidebar && <span className="font-bold text-gray-900 dark:text-white">SchoolSync</span>}
          </div>

          <nav className="flex-1 py-4 px-2 flex flex-col gap-1 overflow-y-auto">
            {NAV.map(item => (
              <button key={item.id} onClick={() => setPage(item.id)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all w-full text-left ${page === item.id ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400" : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"}`}>
                <span className="text-base w-5 flex-shrink-0">{item.i}</span>
                {sidebar && (
                  <>
                    <span className="truncate flex-1">{item.l}</span>
                    {item.badge && page !== item.id && (
                      <span className="text-[10px] bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded font-bold">{item.badge}</span>
                    )}
                  </>
                )}
              </button>
            ))}
          </nav>

          <button onClick={() => setSidebar(!sidebar)} className="m-3 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all">
            <span>{sidebar ? "◀" : "▶"}</span>
            {sidebar && <span>Collapse</span>}
          </button>
        </aside>

        {/* ── Main ── */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between px-6 flex-shrink-0 shadow-sm">
            <span className="font-semibold text-gray-900 dark:text-white">
              {NAV.find(n => n.id === page)?.l || "Dashboard"}
            </span>
            <div className="flex items-center gap-3">
              <button onClick={() => setDark(!dark)} className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-all text-lg">
                {dark ? "☀️" : "🌙"}
              </button>
              <div className="flex items-center gap-2 pl-3 border-l border-gray-100 dark:border-gray-800">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">A</div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hidden sm:block">Admin</span>
              </div>
            </div>
          </header>

          <main className="flex-1 p-6 overflow-auto">
            {renderPage(page, pageProps)}
          </main>
        </div>
      </div>

      {/* ── Toasts ── */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id}
            className={`flex items-center gap-3 px-5 py-3 rounded-2xl shadow-2xl text-sm font-semibold text-white pointer-events-auto ${t.type === "error" ? "bg-rose-500" : t.type === "warn" ? "bg-amber-500" : "bg-emerald-500"}`}
            style={{ animation: "slideIn 0.3s ease" }}>
            <span>{t.type === "error" ? "⚠️" : t.type === "warn" ? "🔔" : "✅"}</span>
            {t.msg}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes slideIn { from { transform: translateX(100%); opacity: 0 } to { transform: translateX(0); opacity: 1 } }
        @media print { aside, header { display: none !important } main { padding: 0 !important } }
      `}</style>
    </div>
  );
}