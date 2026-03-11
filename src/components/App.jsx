import { useState, useEffect, useCallback } from "react";
import { useStore } from "./store";
import { authApi, setAuthToken } from "./api";
import { LandingPage }    from "./LandingPage";
import { LoginPage }      from "./LoginPage";
import { Dashboard }          from "./Dashboard";
import { AutoSchedulePage }   from "./AutoSchedulePage";
import { TimetablePage }      from "./TimetablePage";
import { TeachersPage, SubjectsPage, ClassesPage } from "./CrudPages";
import { PeriodsPage }        from "./PeriodsPage";
import { AvailabilityPage }   from "./AvailabilityPage";
import { PermissionsPanel }   from "./PermissionsPanel";

// ── All modules that appear in the sidebar ──────────────────
const ALL_NAV = [
  { id: "dashboard",     l: "Dashboard",     i: "⊞" },
  { id: "auto",          l: "Auto-Schedule", i: "🤖", badge: "AI" },
  { id: "timetable",     l: "Timetable",     i: "▦" },
  { id: "availability",  l: "Availability",  i: "📊" },
  { id: "teachers",      l: "Teachers",      i: "👤" },
  { id: "subjects",      l: "Subjects",      i: "📚" },
  { id: "classes",       l: "Classes",       i: "🏫" },
  { id: "periods",       l: "Periods",       i: "⏰" },
  { id: "permissions",   l: "Permissions",   i: "🔐", superAdminOnly: true },
];

// Map nav ID → module key used in permissions
const NAV_TO_MODULE = {
  dashboard:    "dashboard",
  auto:         "auto_schedule",
  timetable:    "timetable",
  availability: "availability",
  teachers:     "teachers",
  subjects:     "subjects",
  classes:      "classes",
  periods:      "periods",
  permissions:  "permissions",
};

function renderPage(page, props) {
  switch (page) {
    case "dashboard":    return <Dashboard         {...props} />;
    case "auto":         return <AutoSchedulePage  {...props} />;
    case "timetable":    return <TimetablePage     {...props} />;
    case "availability": return <AvailabilityPage  {...props} />;
    case "teachers":     return <TeachersPage      {...props} />;
    case "subjects":     return <SubjectsPage      {...props} />;
    case "classes":      return <ClassesPage       {...props} />;
    case "periods":      return <PeriodsPage       {...props} />;
    case "permissions":  return <PermissionsPanel  {...props} />;
    default:             return <Dashboard         {...props} />;
  }
}

// ────────────────────────────────────────────────────────────
// APP ROOT
// ────────────────────────────────────────────────────────────
export default function App() {
  // Auth state
  const [view,  setView]  = useState("landing"); // "landing" | "login" | "app"
  const [user,  setUser]  = useState(null);       // { id, name, email, role, permissions }

  // UI state
  const [dark,    setDark]    = useState(() => localStorage.getItem("tt-dark") === "true");
  const [sidebar, setSidebar] = useState(true);
  const [page,    setPage]    = useState(null); // null = will be set after login
  const [toasts,  setToasts]  = useState([]);

  const { bootstrap, loading, error } = useStore();

  // Restore session on mount
  useEffect(() => {
    const token    = localStorage.getItem("ss-token");
    const userData = localStorage.getItem("ss-user");
    if (token && userData) {
      const u = JSON.parse(userData);
      setAuthToken(token);
      setUser(u);

      // Restore to first accessible page — not always dashboard
      const perms = u.permissions || {};
      const r     = u.role;
      const first = r === "super_admin"
        ? "dashboard"
        : ALL_NAV.find(n =>
            !n.superAdminOnly &&
            NAV_TO_MODULE[n.id] &&
            perms[NAV_TO_MODULE[n.id]] === true
          )?.id ?? "no_access";

      setPage(first);
      setView("app");
    }
  }, []);

  // Bootstrap data once logged in
  useEffect(() => {
    if (view === "app") bootstrap();
  }, [view]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("tt-dark", dark);
  }, [dark]);

  const toast = useCallback((msg, type = "success") => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 4000);
  }, []);

  // ── Auth handlers ──────────────────────────────────────────
  const handleLoginSuccess = (data) => {
    const fullUser = { ...data.user, permissions: data.permissions || {} };
    setUser(fullUser);
    setAuthToken(data.token);
    localStorage.setItem("ss-token", data.token);
    localStorage.setItem("ss-user", JSON.stringify(fullUser));

    // Land on first permitted page — dashboard is NOT guaranteed to be enabled
    const perms = data.permissions || {};
    const r     = data.user.role;
    const first = r === "super_admin"
      ? "dashboard"
      : ALL_NAV.find(n =>
          !n.superAdminOnly &&
          NAV_TO_MODULE[n.id] &&
          perms[NAV_TO_MODULE[n.id]] === true
        )?.id ?? "no_access";

    setPage(first);
    setView("app");
    toast(`Welcome back, ${data.user.name}! 👋`);
  };

  const handleLogout = async () => {
    try { await authApi.logout(); } catch (_) {}
    setAuthToken(null);
    localStorage.removeItem("ss-token");
    localStorage.removeItem("ss-user");
    setUser(null);
    setView("landing");
    toast("Logged out successfully");
  };

  // ── Permission check ───────────────────────────────────────
  const hasAccess = (navId) => {
    if (!user) return false;
    if (user.role === "super_admin") return true;
    const modKey = NAV_TO_MODULE[navId];
    if (!modKey) return true;
    // Check DB permission — dashboard is NOT special, must be explicitly enabled
    return user.permissions?.[modKey] === true;
  };

  // Filter nav to only items user can access
  const visibleNav = ALL_NAV.filter(item => {
    if (item.superAdminOnly) return user?.role === "super_admin";
    return hasAccess(item.id);
  });

  // First accessible page for this user (fallback when dashboard is disabled)
  const firstAccessiblePage = visibleNav[0]?.id || "dashboard";

  const role = user?.role || "admin";
  const roleLabel = role.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  const roleColors = {
    super_admin:"#f59e0b", admin:"#6366f1", teacher:"#10b981",
    accountant:"#3b82f6", receptionist:"#ec4899", parent:"#8b5cf6",
    librarian:"#06b6d4", transport:"#f97316", exam_controller:"#14b8a6",
    online_classes:"#a855f7", it_support:"#64748b",
  };
  const roleColor = roleColors[role] || "#6366f1";

  // ── VIEWS ─────────────────────────────────────────────────
  if (view === "landing") return <LandingPage onLogin={() => setView("login")} />;
  if (view === "login")   return <LoginPage onSuccess={handleLoginSuccess} onBack={() => setView("landing")} />;

  // ── APP SHELL ─────────────────────────────────────────────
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
        <button onClick={bootstrap} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors">Retry</button>
      </div>
    </div>
  );

  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen flex bg-gray-50 dark:bg-gray-950 transition-colors duration-300">

        {/* ── Sidebar ── */}
        <aside className={`flex-shrink-0 transition-all duration-300 ${sidebar ? "w-56" : "w-16"} bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 flex flex-col shadow-sm z-20`}>
          {/* Logo */}
          <div className={`h-16 flex items-center ${sidebar ? "px-5 gap-3" : "justify-center"} border-b border-gray-100 dark:border-gray-800`}>
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0" style={{ background:"linear-gradient(135deg,#6366f1,#8b5cf6)" }}>🏫</div>
            {sidebar && <span className="font-bold text-gray-900 dark:text-white text-sm">SchoolSync</span>}
          </div>

          {/* Nav */}
          <nav className="flex-1 py-4 px-2 flex flex-col gap-1 overflow-y-auto">
            {visibleNav.map(item => (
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

          {/* Collapse */}
          <button onClick={() => setSidebar(!sidebar)} className="m-3 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all">
            <span>{sidebar ? "◀" : "▶"}</span>
            {sidebar && <span>Collapse</span>}
          </button>
        </aside>

        {/* ── Main area ── */}
        <div className="flex-1 flex flex-col min-w-0">

          {/* Header */}
          <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between px-6 flex-shrink-0 shadow-sm">
            <div className="flex flex-col">
              <span className="font-semibold text-gray-900 dark:text-white text-sm">{ALL_NAV.find(n => n.id === page)?.l || "Dashboard"}</span>
              {user?.school?.name && <span className="text-[11px] text-gray-400">{user.school.name}</span>}
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => setDark(!dark)} className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-all text-lg">
                {dark ? "☀️" : "🌙"}
              </button>
              {/* Role chip */}
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold" style={{ background:`${roleColor}18`, color:roleColor, border:`1px solid ${roleColor}35` }}>
                {roleLabel}
              </div>
              {/* User avatar + logout */}
              <div className="flex items-center gap-2 pl-3 border-l border-gray-100 dark:border-gray-800">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-xs" style={{ background:roleColor }}>
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
                {sidebar && <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hidden md:block max-w-[100px] truncate">{user?.name}</span>}
                <button onClick={handleLogout} title="Logout" className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500 transition-all text-sm ml-1">
                  ↪
                </button>
              </div>
            </div>
          </header>

          {/* Trial expiry banner */}
          {user?.school?.plan === "trial" && user?.school?.trial_ends_at && (() => {
            const daysLeft = Math.ceil((new Date(user.school.trial_ends_at) - new Date()) / 86400000);
            if (daysLeft > 7) return null;
            return (
              <div style={{ padding:"10px 24px", background: daysLeft <= 0 ? "#7f1d1d" : "#78350f", borderBottom:"1px solid rgba(255,255,255,.1)", display:"flex", alignItems:"center", gap:"10px" }}>
                <span style={{ fontSize:"14px" }}>{daysLeft <= 0 ? "⛔" : "⚠️"}</span>
                <span style={{ fontSize:"13px", color:"#fef3c7", fontWeight:500 }}>
                  {daysLeft <= 0
                    ? "Your trial has expired. Contact support to continue."
                    : `Trial expires in ${daysLeft} day${daysLeft !== 1 ? "s" : ""}. Upgrade to keep access.`}
                </span>
                <button style={{ marginLeft:"auto", padding:"4px 14px", borderRadius:"7px", background:"#f59e0b", border:"none", color:"#000", fontSize:"12px", fontWeight:700, cursor:"pointer" }}>
                  Upgrade Now
                </button>
              </div>
            );
          })()}

          {/* No access at all — no modules enabled for this role */}
          {page === "no_access" ? (
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center max-w-sm">
                <div className="text-5xl mb-4">🚫</div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Modules Enabled</h2>
                <p className="text-gray-400 text-sm">Your account has no modules enabled yet. Contact your Super Admin to grant access.</p>
              </div>
            </div>

          ) : !hasAccess(page) ? (
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center max-w-sm">
                <div className="text-5xl mb-4">🔐</div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Access Restricted</h2>
                <p className="text-gray-400 text-sm mb-6">Your role <strong style={{ color:roleColor }}>{roleLabel}</strong> doesn't have access to this module. Contact your Super Admin.</p>
                <button onClick={() => setPage(firstAccessiblePage)} className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors">
                  Go Back
                </button>
              </div>
            </div>
          ) : (
            <main className="flex-1 p-6 overflow-auto">
              {renderPage(page, pageProps)}
            </main>
          )}
        </div>
      </div>

      {/* ── Toasts ── */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id}
            className={`flex items-center gap-3 px-5 py-3 rounded-2xl shadow-2xl text-sm font-semibold text-white pointer-events-auto ${t.type === "error" ? "bg-rose-500" : t.type === "warn" ? "bg-amber-500" : "bg-emerald-500"}`}
            style={{ animation:"slideIn 0.3s ease" }}>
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