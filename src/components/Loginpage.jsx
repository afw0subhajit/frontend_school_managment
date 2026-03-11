import { useState } from "react";
import { authApi } from "./api";

const ROLES = [
    { key: "super_admin", label: "Super Admin", icon: "⚡", color: "#f59e0b" },
    { key: "admin", label: "Admin", icon: "🛡️", color: "#6366f1" },
    { key: "teacher", label: "Teacher", icon: "📖", color: "#10b981" },
    { key: "accountant", label: "Accountant", icon: "💰", color: "#3b82f6" },
    { key: "receptionist", label: "Receptionist", icon: "🪧", color: "#ec4899" },
    { key: "parent", label: "Parents", icon: "👨‍👩‍👧", color: "#8b5cf6" },
    { key: "librarian", label: "Librarian", icon: "📚", color: "#06b6d4" },
    { key: "transport", label: "Transport", icon: "🚌", color: "#f97316" },
    { key: "exam_controller", label: "Exam Controller", icon: "📝", color: "#14b8a6" },
    { key: "online_classes", label: "Online Classes", icon: "🎥", color: "#a855f7" },
    { key: "it_support", label: "IT Support", icon: "💻", color: "#64748b" },
];

export function LoginPage({ onSuccess, onBack }) {
    const [selectedRole, setSelectedRole] = useState("admin");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showPass, setShowPass] = useState(false);
    const [step, setStep] = useState("role"); // "role" | "creds" | "register"

    const [regForm, setRegForm] = useState({ school_name: "", school_email: "", admin_name: "", admin_email: "", password: "", password_confirmation: "", phone: "" });
    const role = ROLES.find(r => r.key === selectedRole) || ROLES[0];

    const handleRegister = async (e) => {
        e.preventDefault();
        if (!regForm.school_name || !regForm.admin_email || !regForm.password) { setError("Please fill all required fields."); return; }
        if (regForm.password !== regForm.password_confirmation) { setError("Passwords do not match."); return; }
        setError(""); setLoading(true);
        try {
            const res = await authApi.registerSchool(regForm);
            onSuccess(res.data);
        } catch (err) {
            setError(err.response?.data?.message || Object.values(err.response?.data?.errors || {})[0]?.[0] || "Registration failed.");
        } finally {
            setLoading(false);
        }
    };

    // const handleLogin = async (e) => {
    //     e.preventDefault();
    //     if (!email || !password) { setError("Email and password are required."); return; }
    //     setError(""); setLoading(true);
    //     try {
    //         const res = await authApi.login({ email, password, role: selectedRole });
    //         onSuccess(res.data); // { user, token, role }
    //     } catch (err) {
    //         setError(err.response?.data?.message || "Invalid credentials. Please try again.");
    //     } finally {
    //         setLoading(false);
    //     }
    // };

    const handleLogin = async (e) => {
  e.preventDefault();

  if (!email || !password) {
    setError("Email and password are required.");
    return;
  }

  setError("");
  setLoading(true);

  try {
    const res = await authApi.login({
      email,
      password,
      role: selectedRole
    });

    console.log("LOGIN RESPONSE:", res);

    const data = res.data || res;

    if (!data.user || !data.token) {
      throw new Error("Invalid login response from server");
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    onSuccess(data);

  } catch (err) {
    console.error("LOGIN ERROR:", err);

    let message = "Invalid email or password.";

    if (err.response?.data?.errors) {
      const firstError = Object.values(err.response.data.errors)[0];
      message = firstError?.[0] || message;
    } else if (err.response?.data?.message) {
      message = err.response.data.message;
    } else if (err.message) {
      message = err.message;
    }

    setError(message);

  } finally {
    setLoading(false);
  }
};

    return (
        <div style={{ fontFamily: "'Outfit',sans-serif", background: "#070810", color: "#e8eaf6", minHeight: "100vh", display: "flex", overflowX: "hidden" }}>
            <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
            <style>{`
        *{box-sizing:border-box;margin:0;padding:0}
        @keyframes orb1{0%,100%{transform:scale(1) translate(0,0)}50%{transform:scale(1.1) translate(20px,-15px)}}
        @keyframes rise{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
        @keyframes shimmer{0%{background-position:-300% center}100%{background-position:300% center}}
        @keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
        .rise{animation:rise .5s cubic-bezier(.22,1,.36,1) both}
        .grad{background:linear-gradient(120deg,#c7d2fe,#818cf8,#a78bfa,#c4b5fd);background-size:250% auto;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:shimmer 5s linear infinite}
        .shake{animation:shake .4s ease}
        .inp{width:100%;padding:13px 16px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);color:#e8eaf6;font-family:'Outfit',sans-serif;font-size:14.5px;outline:none;transition:border-color .2s,background .2s}
        .inp:focus{border-color:rgba(99,102,241,.6);background:rgba(99,102,241,.05)}
        .inp::placeholder{color:rgba(232,234,246,.28)}
        .btnp{background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;border:none;border-radius:12px;padding:14px 32px;font-family:'Outfit',sans-serif;font-weight:600;font-size:15px;cursor:pointer;transition:all .2s;box-shadow:0 4px 24px rgba(99,102,241,.4);width:100%}
        .btnp:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 8px 40px rgba(99,102,241,.55);filter:brightness(1.08)}
        .btnp:disabled{opacity:.5;cursor:not-allowed}
        .role-chip{padding:10px 14px;border-radius:12px;cursor:pointer;transition:all .18s ease;display:flex;align-items:center;gap:10px;border:1px solid rgba(255,255,255,.07);background:rgba(255,255,255,.02)}
        .role-chip:hover{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.14)}
        .back-btn{background:none;border:none;color:rgba(232,234,246,.4);font-family:'Outfit',sans-serif;font-size:13.5px;cursor:pointer;display:flex;align-items:center;gap:6px;transition:color .2s;padding:0}
        .back-btn:hover{color:#a5b4fc}
      `}</style>

            {/* Ambient */}
            <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
                <div style={{ position: "absolute", top: "-20%", right: "-5%", width: "600px", height: "600px", borderRadius: "50%", background: `radial-gradient(circle,${role.color}20 0%,transparent 65%)`, transition: "background 1s ease", animation: "orb1 14s ease-in-out infinite" }} />
                <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(99,102,241,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(99,102,241,.03) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />
            </div>

            {/* Left branding panel */}
            <div style={{ flex: "0 0 420px", position: "relative", zIndex: 1, display: "flex", flexDirection: "column", padding: "48px", borderRight: "1px solid rgba(255,255,255,.06)", background: "rgba(255,255,255,.01)" }}>
                {/* Logo */}
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "auto" }}>
                    <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", boxShadow: "0 4px 16px rgba(99,102,241,.5)" }}>🏫</div>
                    <span style={{ fontWeight: 700, fontSize: "17px", letterSpacing: "-.4px" }}>SchoolSync</span>
                </div>

                {/* Center content */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                    <div style={{ fontSize: "48px", marginBottom: "20px" }}>{role.icon}</div>
                    <h2 style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontSize: "36px", fontWeight: 400, letterSpacing: "-1px", lineHeight: 1.15, marginBottom: "14px" }}>
                        Welcome back,<br />
                        <em className="grad" style={{ fontStyle: "italic" }}>{role.label}</em>
                    </h2>
                    <p style={{ color: "rgba(232,234,246,.38)", fontSize: "14px", fontWeight: 300, lineHeight: 1.7, maxWidth: "300px" }}>
                        Sign in to access your SchoolSync dashboard with role-specific modules and permissions.
                    </p>

                    {/* Role indicators */}
                    <div style={{ marginTop: "36px", display: "flex", flexDirection: "column", gap: "10px" }}>
                        {["Secure role-based access", "Real-time sync across modules", "Permission-controlled views"].map(t => (
                            <div key={t} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: role.color, flexShrink: 0 }} />
                                <span style={{ fontSize: "13px", color: "rgba(232,234,246,.4)", fontWeight: 300 }}>{t}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Back to landing */}
                <button className="back-btn" onClick={onBack}>← Back to Home</button>
            </div>

            {/* Right login form */}
            <div style={{ flex: 1, position: "relative", zIndex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "48px" }}>
                <div style={{ width: "100%", maxWidth: "460px" }}>

                    {/* Step indicator */}
                    <div className="rise" style={{ animationDelay: ".05s", display: "flex", alignItems: "center", gap: "8px", marginBottom: "36px" }}>
                        {["Select Role", "Sign In"].map((s, i) => (
                            <div key={s} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <div style={{ width: "24px", height: "24px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 700, background: (step === "role" && i === 0) || (step === "creds" && i === 1) ? role.color : "rgba(255,255,255,.08)", color: (step === "role" && i === 0) || (step === "creds" && i === 1) ? "#fff" : "rgba(232,234,246,.3)" }}>{i + 1}</div>
                                <span style={{ fontSize: "13px", fontWeight: 500, color: (step === "role" && i === 0) || (step === "creds" && i === 1) ? "rgba(232,234,246,.8)" : "rgba(232,234,246,.3)" }}>{s}</span>
                                {i === 0 && <span style={{ color: "rgba(255,255,255,.15)", margin: "0 4px" }}>→</span>}
                            </div>
                        ))}
                    </div>

                    {step === "role" ? (

                        /* ── STEP 1: Role selection ── */
                        <div>
                            <div className="rise" style={{ animationDelay: ".1s", marginBottom: "8px" }}>
                                <h1 style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontSize: "32px", fontWeight: 400 }}>
                                    Choose your role
                                </h1>
                            </div>

                            <p className="rise" style={{ animationDelay: ".18s", color: "rgba(232,234,246,.38)", fontSize: "14px", marginBottom: "28px" }}>
                                Select the role that matches your position at the school.
                            </p>

                            <div className="rise" style={{ animationDelay: ".24s", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "28px" }}>
                                {ROLES.map(r => (
                                    <button
                                        key={r.key}
                                        className="role-chip"
                                        onClick={() => setSelectedRole(r.key)}
                                        style={{
                                            border: `1px solid ${selectedRole === r.key ? r.color + "55" : "rgba(255,255,255,.07)"}`,
                                            background: selectedRole === r.key ? `${r.color}10` : "rgba(255,255,255,.02)"
                                        }}
                                    >
                                        <span style={{ fontSize: "20px" }}>{r.icon}</span>
                                        <div>
                                            <div style={{ fontSize: "12.5px", fontWeight: 600, color: selectedRole === r.key ? r.color : "rgba(232,234,246,.75)" }}>
                                                {r.label}
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>

                            <button
                                className="btnp"
                                style={{ background: `linear-gradient(135deg,${role.color},${role.color}cc)` }}
                                onClick={() => setStep("creds")}
                            >
                                Continue as {role.label} →
                            </button>
                        </div>

                    ) : step === "creds" ? (

                        /* ── STEP 2: Login ── */
                        <form onSubmit={handleLogin}>
                            <div style={{ marginBottom: "18px" }}>
                                <button type="button" className="back-btn" onClick={() => { setStep("role"); setError(""); }}>
                                    ← Back
                                </button>
                            </div>

                            <h1 style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontSize: "32px", fontWeight: 400 }}>
                                Sign in
                            </h1>

                            {error && (
                                <div className="shake" style={{ marginBottom: "20px", padding: "12px 16px", borderRadius: "11px", background: "rgba(239,68,68,.12)" }}>
                                    ⚠️ {error}
                                </div>
                            )}

                            <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "24px" }}>
                                <input
                                    className="inp"
                                    type="email"
                                    placeholder="you@school.edu"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                />

                                <input
                                    className="inp"
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                />
                            </div>

                            <button type="submit" className="btnp" disabled={loading}>
                                {loading ? "Signing in…" : `Sign in as ${role.label} →`}
                            </button>

                            <div style={{ marginTop: "20px", textAlign: "center" }}>
                                <span style={{ fontSize: "13px", color: "rgba(232,234,246,.35)" }}>
                                    New school?
                                </span>

                                <button
                                    type="button"
                                    onClick={() => { setStep("register"); setError(""); }}
                                    style={{ background: "none", border: "none", color: role.color, fontWeight: 600, cursor: "pointer" }}
                                >
                                    Register your school →
                                </button>
                            </div>
                        </form>

                    ) : (

                        /* ── STEP 3: Register School ── */
                        <form onSubmit={handleRegister}>
                            <div style={{ marginBottom: "18px" }}>
                                <button
                                    type="button"
                                    className="back-btn"
                                    onClick={() => { setStep("creds"); setError(""); }}
                                >
                                    ← Back to Sign In
                                </button>
                            </div>

                            <h1 style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontSize: "30px", fontWeight: 400 }}>
                                Register your school
                            </h1>

                            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "20px" }}>
                                <input
                                    className="inp"
                                    placeholder="School Name"
                                    value={regForm.school_name}
                                    onChange={e => setRegForm(p => ({ ...p, school_name: e.target.value }))}
                                />

                                <input
                                    className="inp"
                                    placeholder="Admin Email"
                                    value={regForm.admin_email}
                                    onChange={e => setRegForm(p => ({ ...p, admin_email: e.target.value }))}
                                />

                                <input
                                    className="inp"
                                    type="password"
                                    placeholder="Password"
                                    value={regForm.password}
                                    onChange={e => setRegForm(p => ({ ...p, password: e.target.value }))}
                                />
                            </div>

                            <button type="submit" className="btnp" style={{ marginTop: "20px" }}>
                                {loading ? "Creating school…" : "Start Trial →"}
                            </button>
                        </form>

                    )}
                </div>
            </div>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
    );
}