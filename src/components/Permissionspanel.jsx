import { useState, useEffect } from "react";
import { authApi } from "./api";

const ROLES = [
  { key: "super_admin",     label: "Super Admin",     icon: "⚡", color: "#f59e0b" },
  { key: "admin",           label: "Admin",           icon: "🛡️", color: "#6366f1" },
  { key: "teacher",         label: "Teacher",         icon: "📖", color: "#10b981" },
  { key: "accountant",      label: "Accountant",      icon: "💰", color: "#3b82f6" },
  { key: "receptionist",    label: "Receptionist",    icon: "🪧", color: "#ec4899" },
  { key: "parent",          label: "Parents",         icon: "👨‍👩‍👧", color: "#8b5cf6" },
  { key: "librarian",       label: "Librarian",       icon: "📚", color: "#06b6d4" },
  { key: "transport",       label: "Transport",       icon: "🚌", color: "#f97316" },
  { key: "exam_controller", label: "Exam Controller", icon: "📝", color: "#14b8a6" },
  { key: "online_classes",  label: "Online Classes",  icon: "🎥", color: "#a855f7" },
  { key: "it_support",      label: "IT Support",      icon: "💻", color: "#64748b" },
];

const MODULES = [
  { key: "dashboard",       label: "Dashboard",       icon: "⊞" },
  { key: "timetable",       label: "Timetable",       icon: "▦" },
  { key: "auto_schedule",   label: "Auto-Schedule",   icon: "🤖" },
  { key: "availability",    label: "Availability",    icon: "📊" },
  { key: "teachers",        label: "Teachers",        icon: "👤" },
  { key: "subjects",        label: "Subjects",        icon: "📚" },
  { key: "classes",         label: "Classes",         icon: "🏫" },
  { key: "periods",         label: "Periods",         icon: "⏰" },
  { key: "fee_management",  label: "Fee Management",  icon: "💳" },
  { key: "library",         label: "Library",         icon: "📖" },
  { key: "transport",       label: "Transport",       icon: "🚌" },
  { key: "examination",     label: "Examination",     icon: "📝" },
  { key: "online_class",    label: "Online Classes",  icon: "🎥" },
  { key: "analytics",       label: "Analytics",       icon: "📈" },
  { key: "reports",         label: "Reports",         icon: "📋" },
  { key: "user_management", label: "User Management", icon: "👥" },
  { key: "settings",        label: "Settings",        icon: "⚙️" },
  { key: "permissions",     label: "Permissions",     icon: "🔐" },
];

// Normalise raw API response:
// MySQL returns 0/1 integers — convert every value to strict boolean
// Also ensures every role+module key exists (default false if missing from DB)
function normalisePermissions(raw) {
  console.log("[Permissions] Raw from API:", JSON.stringify(raw));
  const result = {};
  for (const role of ROLES) {
    result[role.key] = {};
    for (const mod of MODULES) {
      if (role.key === "super_admin") {
        result[role.key][mod.key] = true;
      } else {
        const val = raw?.[role.key]?.[mod.key];
        // Only true (boolean) or 1 (integer) = ON. Everything else = OFF.
        result[role.key][mod.key] = (val === true || val === 1) ? true : false;
      }
    }
  }
  console.log("[Permissions] After normalise:", JSON.stringify(result));
  return result;
}

export function PermissionsPanel({ toast }) {
  // Start with null — don't show stale defaults while loading
  const [permissions, setPermissions] = useState(null);
  const [activeRole,  setActiveRole]  = useState("admin");
  const [saving,      setSaving]      = useState(false);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState("");
  const [saved,       setSaved]       = useState(false);

  // Always fetch fresh from API — never trust cached/stale state
  const fetchPermissions = () => {
    setLoading(true);
    setError("");
    setPermissions(null); // clear stale state first
    authApi.getPermissions()
      .then(raw => {
        // NOTE: Axios interceptor in api.js already unwraps res.data
        // so `raw` here IS the permissions object directly — not res.data
        console.log("[Permissions] raw (already unwrapped):", raw, "type:", typeof raw);
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
          setError("Server returned invalid permissions data.");
          return;
        }
        setPermissions(normalisePermissions(raw));
      })
      .catch(err => {
        console.error("[Permissions] fetch error:", err);
        setError("Failed to load permissions. " + (err?.response?.data?.message || err?.message || ""));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPermissions();
  }, []);

  const toggle = (roleKey, moduleKey) => {
    if (roleKey === "super_admin") return;
    setPermissions(prev => {
      // current value — coerce to strict boolean before flipping
      const current = prev[roleKey][moduleKey] === true || prev[roleKey][moduleKey] === 1;
      return {
        ...prev,
        [roleKey]: {
          ...prev[roleKey],
          [moduleKey]: !current,   // always writes true/false, never 0/1
        },
      };
    });
    setSaved(false);
  };

  const toggleAll = (roleKey, val) => {
    if (roleKey === "super_admin") return;
    setPermissions(prev => ({
      ...prev,
      [roleKey]: Object.fromEntries(MODULES.map(m => [m.key, Boolean(val)])),
    }));
    setSaved(false);
  };

  const savePermissions = async () => {
    setSaving(true);
    try {
      await authApi.savePermissions(permissions);
      // Re-fetch from DB after save — single source of truth
      fetchPermissions();
      setSaved(true);
      toast("✅ Permissions saved successfully");
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      toast(e?.response?.data?.message || "Failed to save permissions", "error");
    } finally {
      setSaving(false);
    }
  };

  // ── Loading state ─────────────────────────────────────────
  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"400px", color:"rgba(255,255,255,.35)" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontSize:"32px", marginBottom:"12px", animation:"spin .8s linear infinite", display:"inline-block" }}>⟳</div>
        <div style={{ fontSize:"14px" }}>Loading permissions from server…</div>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  // ── Error state ───────────────────────────────────────────
  if (error || !permissions) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"400px" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontSize:"32px", marginBottom:"12px" }}>⚠️</div>
        <div style={{ fontSize:"14px", color:"#fca5a5", marginBottom:"16px" }}>{error || "Could not load permissions."}</div>
        <button onClick={fetchPermissions}
          style={{ padding:"8px 20px", borderRadius:"9px", background:"#6366f1", border:"none", color:"#fff", fontSize:"13px", fontWeight:600, cursor:"pointer" }}>
          Retry
        </button>
      </div>
    </div>
  );

  const role         = ROLES.find(r => r.key === activeRole);
  const rolePerms    = permissions[activeRole] || {};
  const enabledCount = MODULES.filter(m => rolePerms[m.key] === true).length;
  const isSA         = activeRole === "super_admin";

  return (
    <div>
      <style>{`
        @keyframes spin{to{transform:rotate(360deg)}}
        .role-tab{padding:10px 16px;border-radius:12px;cursor:pointer;transition:all .18s ease;display:flex;align-items:center;gap:10px;border:1px solid transparent;width:100%;text-align:left;background:none}
        .role-tab:hover{background:rgba(255,255,255,.04)}
        .mod-row{display:flex;align-items:center;justify-content:space-between;padding:13px 18px;border-radius:12px;border:1px solid rgba(255,255,255,.06);background:rgba(255,255,255,.02);transition:all .18s;cursor:pointer}
        .mod-row:hover{background:rgba(255,255,255,.04);border-color:rgba(255,255,255,.1)}
      `}</style>

      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"28px" }}>
        <div>
          <h2 style={{ fontSize:"22px", fontWeight:700, color:"rgba(255,255,255,.9)", marginBottom:"4px" }}>🔐 Permission Matrix</h2>
          <p style={{ fontSize:"13px", color:"rgba(255,255,255,.35)", fontWeight:300 }}>Control which modules each role can access. Changes are saved to the database.</p>
        </div>
        <button onClick={savePermissions} disabled={saving || saved}
          style={{ padding:"10px 24px", borderRadius:"11px", border:"none", background:saved?"rgba(16,185,129,.2)":"linear-gradient(135deg,#6366f1,#8b5cf6)", color:saved?"#6ee7b7":"#fff", fontFamily:"'Outfit',sans-serif", fontSize:"13.5px", fontWeight:600, cursor:saving||saved?"not-allowed":"pointer", transition:"all .2s", opacity:saving?.7:1, boxShadow:saved?"none":"0 4px 20px rgba(99,102,241,.4)" }}>
          {saved ? "✓ Saved" : saving ? "Saving…" : "Save Changes"}
        </button>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"240px 1fr", gap:"24px" }}>

        {/* Role list */}
        <div style={{ background:"rgba(255,255,255,.025)", borderRadius:"18px", border:"1px solid rgba(255,255,255,.07)", padding:"12px" }}>
          <div style={{ fontSize:"10.5px", fontWeight:600, color:"rgba(255,255,255,.2)", textTransform:"uppercase", letterSpacing:"1.2px", padding:"8px 10px 12px" }}>Roles</div>
          <div style={{ display:"flex", flexDirection:"column", gap:"4px" }}>
            {ROLES.map(r => {
              const count = r.key === "super_admin"
                ? MODULES.length
                : MODULES.filter(m => permissions[r.key]?.[m.key] === true).length;
              return (
                <button key={r.key} className="role-tab"
                  onClick={() => setActiveRole(r.key)}
                  style={{ border:`1px solid ${activeRole===r.key ? r.color+"50" : "transparent"}`, background:activeRole===r.key ? `${r.color}10` : "none" }}>
                  <span style={{ fontSize:"20px" }}>{r.icon}</span>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:"13px", fontWeight:600, color:activeRole===r.key ? r.color : "rgba(232,234,246,.75)" }}>{r.label}</div>
                    <div style={{ fontSize:"11px", color:"rgba(232,234,246,.3)", marginTop:"1px" }}>{count}/{MODULES.length} modules</div>
                  </div>
                  {r.key === "super_admin" && (
                    <span style={{ fontSize:"10px", padding:"2px 7px", borderRadius:"999px", background:"rgba(245,158,11,.15)", color:"#fbbf24", fontWeight:600 }}>FULL</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Module toggles */}
        <div>
          {/* Role header */}
          <div style={{ padding:"20px 22px", borderRadius:"18px", border:`1px solid ${role.color}30`, background:`${role.color}08`, marginBottom:"16px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <div style={{ display:"flex", alignItems:"center", gap:"14px" }}>
              <span style={{ fontSize:"32px" }}>{role.icon}</span>
              <div>
                <div style={{ fontSize:"18px", fontWeight:700, color:role.color }}>{role.label}</div>
                <div style={{ fontSize:"12.5px", color:"rgba(232,234,246,.4)", marginTop:"2px" }}>
                  {isSA ? "Full system access — cannot be restricted" : `${enabledCount} of ${MODULES.length} modules enabled`}
                </div>
              </div>
            </div>
            {!isSA && (
              <div style={{ display:"flex", gap:"10px" }}>
                <button onClick={() => toggleAll(activeRole, true)}
                  style={{ padding:"7px 16px", borderRadius:"9px", border:"1px solid rgba(16,185,129,.3)", background:"rgba(16,185,129,.1)", color:"#6ee7b7", fontSize:"12.5px", fontWeight:600, cursor:"pointer" }}>
                  Enable All
                </button>
                <button onClick={() => toggleAll(activeRole, false)}
                  style={{ padding:"7px 16px", borderRadius:"9px", border:"1px solid rgba(239,68,68,.3)", background:"rgba(239,68,68,.1)", color:"#fca5a5", fontSize:"12.5px", fontWeight:600, cursor:"pointer" }}>
                  Disable All
                </button>
              </div>
            )}
          </div>

          {isSA ? (
            <div style={{ padding:"32px", textAlign:"center", borderRadius:"16px", border:"1px solid rgba(245,158,11,.2)", background:"rgba(245,158,11,.06)" }}>
              <div style={{ fontSize:"28px", marginBottom:"12px" }}>⚡</div>
              <div style={{ fontSize:"16px", fontWeight:600, color:"#fbbf24", marginBottom:"8px" }}>Super Admin has unrestricted access</div>
              <div style={{ fontSize:"13px", color:"rgba(232,234,246,.38)", fontWeight:300 }}>This role always has full access to all modules and cannot be restricted.</div>
            </div>
          ) : (
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"8px" }}>
              {MODULES.map(mod => {
                // Strictly compare to true — 0/null/undefined all render as OFF
                const enabled = rolePerms[mod.key] === true;
                return (
                  <div key={mod.key} className="mod-row" onClick={() => toggle(activeRole, mod.key)}>
                    <div style={{ display:"flex", alignItems:"center", gap:"12px" }}>
                      <span style={{ fontSize:"18px" }}>{mod.icon}</span>
                      <div style={{ fontSize:"13.5px", fontWeight:600, color:enabled ? "rgba(232,234,246,.85)" : "rgba(232,234,246,.35)" }}>
                        {mod.label}
                      </div>
                    </div>
                    {/* Toggle switch */}
                    <div style={{
                      width:"42px", height:"24px", borderRadius:"999px",
                      background: enabled ? role.color : "rgba(255,255,255,.12)",
                      transition:"background .2s", position:"relative", flexShrink:0,
                    }}>
                      <div style={{
                        position:"absolute", top:"3px",
                        left: enabled ? "21px" : "3px",
                        width:"18px", height:"18px", borderRadius:"50%",
                        background:"#fff", transition:"left .2s",
                        boxShadow:"0 1px 4px rgba(0,0,0,.4)",
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}