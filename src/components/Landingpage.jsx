import { useState, useEffect } from "react";

const ROLES = [
  { key: "super_admin",     label: "Super Admin",     icon: "⚡", color: "#f59e0b", desc: "Full system control, user management & permission matrix" },
  { key: "admin",           label: "Admin",           icon: "🛡️", color: "#6366f1", desc: "School operations, staff management & configuration" },
  { key: "teacher",         label: "Teacher",         icon: "📖", color: "#10b981", desc: "Timetable, classes, attendance & student progress" },
  { key: "accountant",      label: "Accountant",      icon: "💰", color: "#3b82f6", desc: "Fee collection, payroll, ledgers & financial reports" },
  { key: "receptionist",    label: "Receptionist",    icon: "🪧", color: "#ec4899", desc: "Admissions, visitor log & front desk operations" },
  { key: "parent",          label: "Parents",         icon: "👨‍👩‍👧", color: "#8b5cf6", desc: "Child progress, attendance, fees & notices" },
  { key: "librarian",       label: "Librarian",       icon: "📚", color: "#06b6d4", desc: "Book catalogue, issue & return records" },
  { key: "transport",       label: "Transport",       icon: "🚌", color: "#f97316", desc: "Routes, vehicles, drivers & student tracking" },
  { key: "exam_controller", label: "Exam Controller", icon: "📝", color: "#14b8a6", desc: "Exam scheduling, mark sheets & report cards" },
  { key: "online_classes",  label: "Online Classes",  icon: "🎥", color: "#a855f7", desc: "Live sessions, LMS, assignments & recordings" },
  { key: "it_support",      label: "IT Support",      icon: "💻", color: "#64748b", desc: "System health, user provisioning & technical support" },
];

const MODULES = [
  { icon: "🗓️", title: "Smart Timetable",    desc: "AI auto-scheduling with conflict detection across all teachers, classes and periods." },
  { icon: "👥", title: "Staff Management",   desc: "Teacher profiles, subject assignments, availability and workload balancing." },
  { icon: "💳", title: "Fee Collection",     desc: "Automated invoicing, payment tracking, receipts and financial dashboards." },
  { icon: "📝", title: "Examination",        desc: "Full exam lifecycle — scheduling, seating, marks entry and report cards." },
  { icon: "📚", title: "Library",            desc: "Digital catalogue, issue/return tracking, overdue notices and fine management." },
  { icon: "🚌", title: "Transport",          desc: "Route planning, GPS tracking, driver management and parent alerts." },
  { icon: "🎥", title: "Online Classes",     desc: "Integrated LMS, live video, recorded sessions and assignment submissions." },
  { icon: "📊", title: "Analytics",          desc: "School-wide insights on attendance, performance, revenue and operations." },
];

export function LandingPage({ onLogin }) {
  const [scrollY,    setScrollY]    = useState(0);
  const [activeRole, setActiveRole] = useState(0);

  useEffect(() => {
    const fn = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setActiveRole(i => (i + 1) % ROLES.length), 2800);
    return () => clearInterval(t);
  }, []);

  const r = ROLES[activeRole];

  return (
    <div style={{ fontFamily:"'Outfit',sans-serif", background:"#070810", color:"#e8eaf6", minHeight:"100vh", overflowX:"hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:#070810}::-webkit-scrollbar-thumb{background:#1e2444;border-radius:3px}
        @keyframes orb1{0%,100%{transform:scale(1) translate(0,0)}50%{transform:scale(1.1) translate(25px,-18px)}}
        @keyframes orb2{0%,100%{transform:scale(1) translate(0,0)}50%{transform:scale(.92) translate(-20px,25px)}}
        @keyframes rise{from{opacity:0;transform:translateY(36px)}to{opacity:1;transform:translateY(0)}}
        @keyframes shimmer{0%{background-position:-300% center}100%{background-position:300% center}}
        @keyframes ticker{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
        @keyframes role-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pdot{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.7)}}
        .rise{animation:rise .75s cubic-bezier(.22,1,.36,1) both}
        .float{animation:float 6s ease-in-out infinite}
        .ri{animation:role-in .3s cubic-bezier(.22,1,.36,1) both}
        .grad{background:linear-gradient(120deg,#c7d2fe,#818cf8,#a78bfa,#c4b5fd);background-size:250% auto;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:shimmer 5s linear infinite}
        .card{transition:transform .25s ease,border-color .25s ease,background .25s ease}
        .card:hover{transform:translateY(-4px);border-color:rgba(99,102,241,.4)!important;background:rgba(99,102,241,.05)!important}
        .btnp{background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;border:none;border-radius:12px;padding:13px 32px;font-family:'Outfit',sans-serif;font-weight:600;font-size:14.5px;cursor:pointer;transition:all .2s;box-shadow:0 4px 24px rgba(99,102,241,.4);white-space:nowrap}
        .btnp:hover{transform:translateY(-2px);box-shadow:0 8px 40px rgba(99,102,241,.6);filter:brightness(1.08)}
        .btng{background:rgba(255,255,255,.04);color:rgba(232,234,246,.65);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:12px 28px;font-family:'Outfit',sans-serif;font-weight:500;font-size:14.5px;cursor:pointer;transition:all .2s;white-space:nowrap}
        .btng:hover{background:rgba(99,102,241,.1);border-color:rgba(99,102,241,.4);color:#c7d2fe;transform:translateY(-1px)}
        .pill{display:inline-flex;align-items:center;gap:6px;padding:5px 16px;border-radius:999px;border:1px solid rgba(99,102,241,.35);background:rgba(99,102,241,.1);font-size:11.5px;font-weight:600;color:#a5b4fc;letter-spacing:.8px;text-transform:uppercase}
        .nav-a{font-size:14px;font-weight:500;color:rgba(232,234,246,.5);text-decoration:none;transition:color .2s;cursor:pointer}
        .nav-a:hover{color:#a5b4fc}
        .role-btn{padding:13px 16px;border-radius:13px;cursor:pointer;text-align:left;transition:all .2s ease;display:flex;align-items:center;gap:12px;width:100%}
      `}</style>

      {/* Ambient BG */}
      <div style={{ position:"fixed",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:0 }}>
        <div style={{ position:"absolute",top:"-15%",left:"-8%",width:"680px",height:"680px",borderRadius:"50%",background:"radial-gradient(circle,rgba(99,102,241,.2) 0%,transparent 65%)",animation:"orb1 14s ease-in-out infinite" }} />
        <div style={{ position:"absolute",bottom:"-10%",right:"-5%",width:"580px",height:"580px",borderRadius:"50%",background:"radial-gradient(circle,rgba(139,92,246,.16) 0%,transparent 65%)",animation:"orb2 18s ease-in-out infinite" }} />
        <div style={{ position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(99,102,241,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(99,102,241,.035) 1px,transparent 1px)",backgroundSize:"60px 60px" }} />
      </div>

      {/* ── NAV ── */}
      <nav style={{ position:"fixed",top:0,left:0,right:0,zIndex:200,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 48px",height:"66px",transition:"all .3s",background:scrollY>60?"rgba(7,8,16,.88)":"transparent",backdropFilter:scrollY>60?"blur(24px)":"none",borderBottom:scrollY>60?"1px solid rgba(255,255,255,.06)":"1px solid transparent" }}>
        <div style={{ display:"flex",alignItems:"center",gap:"10px" }}>
          <div style={{ width:"36px",height:"36px",borderRadius:"10px",background:"linear-gradient(135deg,#6366f1,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"18px",boxShadow:"0 4px 16px rgba(99,102,241,.5)" }}>🏫</div>
          <span style={{ fontWeight:700,fontSize:"17px",letterSpacing:"-.4px" }}>SchoolSync</span>
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:"36px" }}>
          {["Features","Modules","Roles","About"].map(l=><span key={l} className="nav-a">{l}</span>)}
        </div>
        <div style={{ display:"flex",gap:"10px",alignItems:"center" }}>
          <button className="btng" style={{ padding:"8px 20px",fontSize:"13.5px" }} onClick={onLogin}>Sign In</button>
          <button className="btnp" style={{ padding:"8px 22px",fontSize:"13.5px" }} onClick={onLogin}>Get Started →</button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{ position:"relative",zIndex:1,minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:"130px 48px 80px",textAlign:"center" }}>
        <div style={{ maxWidth:"860px",width:"100%" }}>
          <div className="rise" style={{ animationDelay:".05s",marginBottom:"24px" }}>
            <span className="pill">
              <span style={{ width:"6px",height:"6px",borderRadius:"50%",background:"#10b981",display:"inline-block",animation:"pdot 2s ease-in-out infinite" }} />
              School Management Platform
            </span>
          </div>
          <h1 className="rise" style={{ animationDelay:".15s",fontFamily:"'Instrument Serif',Georgia,serif",fontSize:"clamp(50px,7.5vw,90px)",fontWeight:400,lineHeight:1.03,letterSpacing:"-2.5px",marginBottom:"28px" }}>
            One platform for<br />
            <em className="grad" style={{ fontStyle:"italic" }}>every school role</em>
          </h1>
          <p className="rise" style={{ animationDelay:".28s",color:"rgba(232,234,246,.45)",fontSize:"clamp(15px,2vw,18px)",fontWeight:300,lineHeight:1.8,maxWidth:"520px",margin:"0 auto 48px" }}>
            From timetables to transport, fees to exams — manage your entire institution with 11 purpose-built role modules and real-time access control.
          </p>
          <div className="rise" style={{ animationDelay:".4s",display:"flex",gap:"14px",justifyContent:"center",flexWrap:"wrap",marginBottom:"72px" }}>
            <button className="btnp" onClick={onLogin}>Login to Dashboard →</button>
            <button className="btng">Watch Demo ▶</button>
          </div>
          <div className="rise" style={{ animationDelay:".52s",display:"flex",gap:"48px",justifyContent:"center",flexWrap:"wrap" }}>
            {[["500+","Schools"],["50K+","Students"],["11","Role Modules"],["99.9%","Uptime"]].map(([v,l])=>(
              <div key={l} style={{ textAlign:"center" }}>
                <div style={{ fontSize:"28px",fontWeight:800,color:"#a5b4fc",letterSpacing:"-1px" }}>{v}</div>
                <div style={{ fontSize:"12px",color:"rgba(232,234,246,.3)",marginTop:"3px",fontWeight:400 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TICKER ── */}
      <div style={{ position:"relative",zIndex:1,overflow:"hidden",borderTop:"1px solid rgba(255,255,255,.05)",borderBottom:"1px solid rgba(255,255,255,.05)",padding:"14px 0",background:"rgba(255,255,255,.018)" }}>
        <div style={{ display:"flex",animation:"ticker 24s linear infinite",width:"max-content" }}>
          {[...ROLES,...ROLES].map((role,i)=>(
            <span key={i} style={{ fontSize:"12.5px",fontWeight:500,color:"rgba(232,234,246,.3)",whiteSpace:"nowrap",padding:"0 26px",display:"flex",alignItems:"center",gap:"8px" }}>
              <span style={{ color:role.color }}>{role.icon}</span> {role.label}
              <span style={{ marginLeft:"18px",color:"rgba(255,255,255,.1)" }}>·</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── DASHBOARD PREVIEW ── */}
      <section style={{ position:"relative",zIndex:1,padding:"100px 48px",maxWidth:"1100px",margin:"0 auto" }}>
        <div style={{ textAlign:"center",marginBottom:"48px" }}>
          <span className="pill" style={{ marginBottom:"20px",display:"inline-flex" }}>Live Preview</span>
          <h2 style={{ fontFamily:"'Instrument Serif',Georgia,serif",fontSize:"clamp(32px,4.5vw,52px)",fontWeight:400,letterSpacing:"-1.5px",lineHeight:1.1 }}>
            See it in <em className="grad" style={{ fontStyle:"italic" }}>action</em>
          </h2>
        </div>
        <div className="float" style={{ borderRadius:"22px",border:"1px solid rgba(255,255,255,.08)",overflow:"hidden",background:"rgba(10,12,24,.96)",boxShadow:"0 60px 140px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.04)" }}>
          {/* Browser bar */}
          <div style={{ padding:"13px 20px",borderBottom:"1px solid rgba(255,255,255,.06)",display:"flex",alignItems:"center",gap:"8px",background:"rgba(255,255,255,.02)" }}>
            <div style={{ display:"flex",gap:"7px" }}>
              {["#ff5f57","#febc2e","#28c840"].map(c=><div key={c} style={{ width:"12px",height:"12px",borderRadius:"50%",background:c,opacity:.8 }} />)}
            </div>
            <div style={{ flex:1,height:"24px",borderRadius:"7px",background:"rgba(255,255,255,.04)",margin:"0 16px",display:"flex",alignItems:"center",paddingLeft:"14px",gap:"8px" }}>
              <span style={{ fontSize:"11px",color:"rgba(255,255,255,.15)" }}>🔒</span>
              <span style={{ fontSize:"11px",color:"rgba(255,255,255,.2)" }}>app.schoolsync.edu/timetable</span>
            </div>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"210px 1fr",minHeight:"320px" }}>
            {/* Sidebar */}
            <div style={{ borderRight:"1px solid rgba(255,255,255,.05)",padding:"20px 12px",display:"flex",flexDirection:"column",gap:"3px" }}>
              <div style={{ fontSize:"10px",fontWeight:600,color:"rgba(255,255,255,.18)",textTransform:"uppercase",letterSpacing:"1.2px",padding:"6px 10px 10px" }}>Navigation</div>
              {[["⊞","Dashboard",false],["🤖","Auto-Schedule",false],["▦","Timetable",true],["📊","Availability",false],["👤","Teachers",false],["📚","Subjects",false],["🏫","Classes",false],["⏰","Periods",false]].map(([ic,nm,ac])=>(
                <div key={nm} style={{ padding:"9px 12px",borderRadius:"8px",display:"flex",alignItems:"center",gap:"9px",background:ac?"rgba(99,102,241,.2)":"transparent",border:ac?"1px solid rgba(99,102,241,.3)":"1px solid transparent" }}>
                  <span style={{ fontSize:"13px" }}>{ic}</span>
                  <span style={{ fontSize:"12px",fontWeight:ac?600:400,color:ac?"#a5b4fc":"rgba(255,255,255,.3)" }}>{nm}</span>
                </div>
              ))}
            </div>
            {/* Grid preview */}
            <div style={{ padding:"24px" }}>
              <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"20px" }}>
                <div>
                  <div style={{ fontSize:"17px",fontWeight:700,color:"rgba(255,255,255,.85)" }}>Timetable</div>
                  <div style={{ fontSize:"11px",color:"rgba(255,255,255,.22)",marginTop:"2px" }}>Class II · ICHAMOTI · 240 entries</div>
                </div>
                <div style={{ display:"flex",gap:"8px" }}>
                  {["🖨️ Print","⬇️ PDF"].map(b=><div key={b} style={{ padding:"6px 14px",borderRadius:"7px",border:"1px solid rgba(255,255,255,.1)",background:"rgba(255,255,255,.04)",fontSize:"11px",color:"rgba(255,255,255,.35)" }}>{b}</div>)}
                </div>
              </div>
              <div style={{ borderRadius:"11px",overflow:"hidden",border:"1px solid rgba(255,255,255,.06)" }}>
                <div style={{ display:"grid",gridTemplateColumns:"52px repeat(6,1fr)" }}>
                  {["","Mon","Tue","Wed","Thu","Fri","Sat"].map((d,i)=>(
                    <div key={i} style={{ padding:"8px 4px",fontSize:"10px",fontWeight:600,textAlign:"center",color:"rgba(255,255,255,.25)",background:"rgba(255,255,255,.03)",borderBottom:"1px solid rgba(255,255,255,.05)" }}>{d}</div>
                  ))}
                  {[
                    ["P1","#6366f1","#10b981","#f59e0b","#6366f1","#10b981",""],
                    ["P2","#10b981","","#6366f1","#f59e0b","","#10b981"],
                    ["P3","","#f59e0b","#10b981","","#6366f1","#f59e0b"],
                    ["P4","#f59e0b","#6366f1","","#10b981","#f59e0b",""],
                  ].map((row,ri)=>row.map((cell,ci)=>(
                    <div key={`${ri}-${ci}`} style={{ padding:"10px 4px",textAlign:"center",borderBottom:"1px solid rgba(255,255,255,.03)",borderRight:ci<6?"1px solid rgba(255,255,255,.03)":"none",background:ci===0?"rgba(255,255,255,.02)":cell?`${cell}18`:"transparent",fontSize:"10px",fontWeight:ci===0?600:400,color:ci===0?"rgba(255,255,255,.28)":cell||"transparent" }}>
                      {ci===0?cell:cell?"●":""}
                    </div>
                  )))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── ROLES ── */}
      <section style={{ position:"relative",zIndex:1,padding:"100px 48px",maxWidth:"1200px",margin:"0 auto" }}>
        <div style={{ textAlign:"center",marginBottom:"64px" }}>
          <span className="pill" style={{ marginBottom:"20px",display:"inline-flex" }}>Role-Based Access</span>
          <h2 style={{ fontFamily:"'Instrument Serif',Georgia,serif",fontSize:"clamp(36px,5vw,58px)",fontWeight:400,letterSpacing:"-1.5px",lineHeight:1.08,marginBottom:"16px" }}>
            Built for <em className="grad" style={{ fontStyle:"italic" }}>every department</em>
          </h2>
          <p style={{ color:"rgba(232,234,246,.4)",fontSize:"16px",fontWeight:300,maxWidth:"440px",margin:"0 auto" }}>
            11 purpose-built modules. Each person sees exactly what they need.
          </p>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 400px",gap:"40px",alignItems:"start" }}>
          {/* List */}
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px" }}>
            {ROLES.map((role,i)=>(
              <button key={role.key} className="role-btn" onClick={()=>setActiveRole(i)}
                style={{ border:`1px solid ${activeRole===i?role.color+"55":"rgba(255,255,255,.07)"}`,background:activeRole===i?`${role.color}10`:"rgba(255,255,255,.02)" }}>
                <span style={{ fontSize:"22px" }}>{role.icon}</span>
                <div>
                  <div style={{ fontSize:"13.5px",fontWeight:600,color:activeRole===i?role.color:"rgba(232,234,246,.75)" }}>{role.label}</div>
                  <div style={{ fontSize:"11px",color:"rgba(232,234,246,.28)",marginTop:"2px",lineHeight:1.4 }}>{role.desc.slice(0,40)}…</div>
                </div>
              </button>
            ))}
          </div>
          {/* Detail */}
          <div key={activeRole} className="ri" style={{ position:"sticky",top:"90px",borderRadius:"24px",border:`1px solid ${r.color}40`,background:"rgba(10,12,24,.97)",padding:"38px 34px",boxShadow:`0 0 80px ${r.color}18` }}>
            <div style={{ fontSize:"50px",marginBottom:"18px" }}>{r.icon}</div>
            <div style={{ fontWeight:700,fontSize:"23px",marginBottom:"8px",color:r.color }}>{r.label}</div>
            <div style={{ color:"rgba(232,234,246,.45)",fontSize:"14px",lineHeight:1.75,marginBottom:"26px",fontWeight:300 }}>{r.desc}</div>
            <div style={{ marginBottom:"26px" }}>
              <div style={{ fontSize:"10px",fontWeight:600,color:"rgba(232,234,246,.22)",textTransform:"uppercase",letterSpacing:"1.2px",marginBottom:"11px" }}>Access Level</div>
              <div style={{ display:"flex",flexWrap:"wrap",gap:"7px" }}>
                {["Dashboard","Timetable","Reports","Settings","Users","Analytics"].map((m,mi)=>(
                  <span key={m} style={{ padding:"4px 12px",borderRadius:"999px",fontSize:"11.5px",fontWeight:500,background:mi<4?`${r.color}20`:"rgba(255,255,255,.04)",border:`1px solid ${mi<4?r.color+"40":"rgba(255,255,255,.07)"}`,color:mi<4?r.color:"rgba(232,234,246,.28)" }}>{m}</span>
                ))}
              </div>
            </div>
            <button className="btnp" style={{ width:"100%",background:`linear-gradient(135deg,${r.color},${r.color}cc)`,boxShadow:`0 4px 24px ${r.color}35` }} onClick={onLogin}>
              Login as {r.label} →
            </button>
          </div>
        </div>
      </section>

      {/* ── MODULES ── */}
      <section style={{ position:"relative",zIndex:1,padding:"100px 48px",maxWidth:"1200px",margin:"0 auto" }}>
        <div style={{ textAlign:"center",marginBottom:"64px" }}>
          <span className="pill" style={{ marginBottom:"20px",display:"inline-flex" }}>Everything Included</span>
          <h2 style={{ fontFamily:"'Instrument Serif',Georgia,serif",fontSize:"clamp(36px,5vw,58px)",fontWeight:400,letterSpacing:"-1.5px",lineHeight:1.08 }}>
            All modules, <em className="grad" style={{ fontStyle:"italic" }}>one platform</em>
          </h2>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:"16px" }}>
          {MODULES.map(m=>(
            <div key={m.title} className="card" style={{ padding:"28px 24px",borderRadius:"18px",border:"1px solid rgba(255,255,255,.07)",background:"rgba(255,255,255,.025)" }}>
              <div style={{ fontSize:"32px",marginBottom:"16px" }}>{m.icon}</div>
              <div style={{ fontWeight:600,fontSize:"15px",marginBottom:"8px",color:"rgba(232,234,246,.85)" }}>{m.title}</div>
              <div style={{ color:"rgba(232,234,246,.36)",fontSize:"13px",lineHeight:1.7,fontWeight:300 }}>{m.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ position:"relative",zIndex:1,padding:"100px 48px" }}>
        <div style={{ maxWidth:"660px",margin:"0 auto",padding:"60px 52px",borderRadius:"28px",border:"1px solid rgba(99,102,241,.25)",background:"radial-gradient(ellipse at 50% 0%,rgba(99,102,241,.15) 0%,rgba(7,8,16,.96) 70%)",textAlign:"center",boxShadow:"0 0 120px rgba(99,102,241,.1)" }}>
          <span className="pill" style={{ marginBottom:"22px",display:"inline-flex" }}>Ready to start?</span>
          <h2 style={{ fontFamily:"'Instrument Serif',Georgia,serif",fontSize:"clamp(32px,5vw,50px)",fontWeight:400,letterSpacing:"-1.5px",lineHeight:1.1,marginBottom:"18px" }}>
            Transform how your<br /><em className="grad" style={{ fontStyle:"italic" }}>school operates</em>
          </h2>
          <p style={{ color:"rgba(232,234,246,.38)",fontSize:"15px",marginBottom:"38px",fontWeight:300,lineHeight:1.75 }}>
            Join 500+ schools already using SchoolSync. Role-based access, AI scheduling, and full operational control.
          </p>
          <div style={{ display:"flex",gap:"14px",justifyContent:"center",flexWrap:"wrap" }}>
            <button className="btnp" onClick={onLogin}>Enter Dashboard →</button>
            <button className="btng">Book a Demo</button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ position:"relative",zIndex:1,borderTop:"1px solid rgba(255,255,255,.06)",padding:"38px 48px",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"16px" }}>
        <div style={{ display:"flex",alignItems:"center",gap:"9px" }}>
          <div style={{ width:"28px",height:"28px",borderRadius:"8px",background:"linear-gradient(135deg,#6366f1,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"14px" }}>🏫</div>
          <span style={{ fontWeight:600,fontSize:"15px" }}>SchoolSync</span>
        </div>
        <div style={{ color:"rgba(232,234,246,.2)",fontSize:"12.5px" }}>© 2026 SchoolSync. All rights reserved.</div>
        <div style={{ display:"flex",gap:"24px" }}>
          {["Privacy","Terms","Support","Contact"].map(l=>(
            <span key={l} style={{ fontSize:"12.5px",color:"rgba(232,234,246,.28)",cursor:"pointer",transition:"color .2s" }}
              onMouseEnter={e=>e.target.style.color="#a5b4fc"} onMouseLeave={e=>e.target.style.color="rgba(232,234,246,.28)"}>{l}</span>
          ))}
        </div>
      </footer>
    </div>
  );
}