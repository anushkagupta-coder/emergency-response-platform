"use client";

import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  const workflowSteps = [
    {
      step: "01",
      badge: "Ingestion",
      title: "Real-Time Incident Reporting",
      desc: "Citizens submit emergency reports with one-click browser GPS coordinates, victim counts, and severity levels. Immediate ingestion into the priority queue.",
      icon: "🚨",
      iconClass: "emergency-pulse",
      color: "#ef4444",
    },
    {
      step: "02",
      badge: "AI Triage",
      title: "Multi-Agent Severity Analysis",
      desc: "LangGraph-powered AI orchestrator runs autonomous triage agents to compute urgency ratings, extract risk factors, and assign priority scores.",
      icon: "🧠",
      iconClass: "brain-pulse",
      color: "#8b5cf6",
    },
    {
      step: "03",
      badge: "Allocation",
      title: "Haversine Resource Selection",
      desc: "Calculates real-time spherical distances across available ambulances, fire engines, and police units to recommend the optimal emergency asset.",
      icon: "🚑",
      iconClass: "vehicle-pulse",
      color: "#3b82f6",
    },
    {
      step: "04",
      badge: "Routing",
      title: "Intelligent Hospital Matching",
      desc: "Matches patient severity with nearby emergency centers, validating bed capacity, specialized trauma equipment, and emergency admission status.",
      icon: "🏥",
      iconClass: "hospital-pulse",
      color: "#10b981",
    },
    {
      step: "05",
      badge: "Validation",
      title: "Conflict Check & Admin Approval",
      desc: "Automated conflict check verifies resource availability while preserving human-in-the-loop oversight. Command officers review and approve with one click.",
      icon: "🛡️",
      iconClass: "shield-pulse",
      color: "#f59e0b",
    },
    {
      step: "06",
      badge: "Dispatch",
      title: "Race-Condition-Proof Dispatch",
      desc: "PostgreSQL optimistic locking prevents duplicate assignment. Real-time 8-second polling streams dispatched unit coordinates to citizen tracking dashboards.",
      icon: "📡",
      iconClass: "radar-pulse",
      color: "#06b6d4",
    },
  ];

  return (
    <main className="landing-page">
      <style jsx global>{`
        .landing-page {
          min-height: 100vh;
          background: linear-gradient(-45deg, #03060f, #070d1c, #050b18, #0a1124);
          background-size: 300% 300%;
          animation: bgShift 24s ease infinite;
          color: #f8fafc;
          font-family: var(--font-inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
          position: relative;
          overflow-x: hidden;
        }

        @keyframes bgShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        /* Ambient grid pattern */
        .landing-page::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 900px;
          background-image: 
            linear-gradient(to right, rgba(255, 255, 255, 0.025) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.025) 1px, transparent 1px);
          background-size: 48px 48px;
          mask-image: radial-gradient(ellipse at center top, black 35%, transparent 75%);
          pointer-events: none;
          z-index: 1;
        }

        /* Smooth Floating Glowing Orbs */
        .glow-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(100px);
          pointer-events: none;
          z-index: 0;
          will-change: transform;
        }

        .glow-red {
          top: -60px;
          left: 12%;
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, rgba(220, 38, 38, 0.18) 0%, transparent 70%);
          animation: floatOrb1 16s ease-in-out infinite alternate;
        }

        .glow-blue {
          top: 140px;
          right: 10%;
          width: 550px;
          height: 550px;
          background: radial-gradient(circle, rgba(37, 99, 235, 0.16) 0%, transparent 70%);
          animation: floatOrb2 20s ease-in-out infinite alternate;
        }

        .glow-purple {
          top: 500px;
          left: 35%;
          width: 450px;
          height: 450px;
          background: radial-gradient(circle, rgba(139, 92, 246, 0.10) 0%, transparent 70%);
          animation: floatOrb3 18s ease-in-out infinite alternate;
        }

        /* Hero Central Glow Aura */
        .hero-aura {
          position: absolute;
          top: 42%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 680px;
          height: 280px;
          background: radial-gradient(ellipse at center, rgba(220, 38, 38, 0.14) 0%, rgba(37, 99, 235, 0.12) 45%, transparent 70%);
          filter: blur(80px);
          pointer-events: none;
          z-index: 0;
        }

        @keyframes floatOrb1 {
          0% { transform: translate3d(0, 0, 0) scale(1); }
          100% { transform: translate3d(40px, -45px, 0) scale(1.08); }
        }

        @keyframes floatOrb2 {
          0% { transform: translate3d(0, 0, 0) scale(1); }
          100% { transform: translate3d(-35px, 35px, 0) scale(0.94); }
        }

        @keyframes floatOrb3 {
          0% { transform: translate3d(0, 0, 0) scale(0.95); }
          100% { transform: translate3d(30px, -30px, 0) scale(1.06); }
        }

        /* Subtle Pulse on Emergency Icons */
        .emergency-pulse {
          display: inline-block;
          animation: iconPulseRed 2.6s ease-in-out infinite;
        }

        @keyframes iconPulseRed {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 0 2px rgba(239, 68, 68, 0.3)); }
          50% { transform: scale(1.1); filter: drop-shadow(0 0 10px rgba(239, 68, 68, 0.7)); }
        }

        .radar-pulse {
          display: inline-block;
          animation: iconPulseCyan 2.8s ease-in-out infinite;
        }

        @keyframes iconPulseCyan {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 0 2px rgba(6, 182, 212, 0.3)); }
          50% { transform: scale(1.1); filter: drop-shadow(0 0 9px rgba(6, 182, 212, 0.7)); }
        }

        .vehicle-pulse {
          display: inline-block;
          animation: iconPulseBlue 3s ease-in-out infinite;
        }

        @keyframes iconPulseBlue {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 0 2px rgba(59, 130, 246, 0.3)); }
          50% { transform: scale(1.08); filter: drop-shadow(0 0 8px rgba(59, 130, 246, 0.6)); }
        }

        .hospital-pulse {
          display: inline-block;
          animation: iconPulseGreen 3.2s ease-in-out infinite;
        }

        @keyframes iconPulseGreen {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 0 2px rgba(16, 185, 129, 0.3)); }
          50% { transform: scale(1.08); filter: drop-shadow(0 0 8px rgba(16, 185, 129, 0.6)); }
        }

        /* Navbar */
        .navbar {
          position: sticky;
          top: 0;
          z-index: 50;
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          background: rgba(4, 9, 18, 0.82);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          padding: 0 6%;
          height: 72px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          transition: background 0.3s ease;
        }

        .logo-wrap {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          user-select: none;
        }

        .logo-icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          box-shadow: 0 0 22px rgba(239, 68, 68, 0.45);
        }

        .logo-text {
          font-weight: 800;
          font-size: 19px;
          letter-spacing: -0.4px;
          background: linear-gradient(180deg, #ffffff 0%, #cbd5e1 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        /* Hero Container */
        .hero-section {
          position: relative;
          z-index: 10;
          max-width: 1080px;
          margin: 0 auto;
          padding: 85px 24px 50px;
          text-align: center;
          animation: fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .pill-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 7px 18px;
          border-radius: 9999px;
          background: rgba(220, 38, 38, 0.12);
          border: 1px solid rgba(220, 38, 38, 0.35);
          color: #f87171;
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          margin-bottom: 26px;
          box-shadow: 0 0 20px rgba(220, 38, 38, 0.15);
        }

        .pill-badge .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #ef4444;
          box-shadow: 0 0 10px #ef4444;
          animation: radarDot 2s infinite;
        }

        @keyframes radarDot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(0.8); }
        }

        .hero-title {
          font-size: clamp(40px, 6.2vw, 70px);
          font-weight: 900;
          line-height: 1.08;
          letter-spacing: -0.035em;
          margin: 0 auto 22px;
          position: relative;
        }

        .hero-title-gradient {
          background: linear-gradient(135deg, #ffffff 35%, #e2e8f0 65%, #60a5fa 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .hero-desc {
          max-width: 680px;
          margin: 0 auto 38px;
          color: #94a3b8;
          font-size: clamp(16px, 1.8vw, 19px);
          line-height: 1.65;
          font-weight: 400;
        }

        /* Action Buttons */
        .btn-primary {
          background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
          color: white;
          border: 1px solid rgba(255, 255, 255, 0.2);
          padding: 14px 28px;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 4px 22px rgba(220, 38, 38, 0.4);
          display: inline-flex;
          align-items: center;
          gap: 9px;
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 32px rgba(220, 38, 38, 0.6);
          border-color: rgba(255, 255, 255, 0.4);
        }

        .btn-secondary {
          background: rgba(255, 255, 255, 0.05);
          color: #e2e8f0;
          border: 1px solid rgba(255, 255, 255, 0.12);
          padding: 14px 28px;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
          display: inline-flex;
          align-items: center;
          gap: 9px;
        }

        .btn-secondary:hover {
          background: rgba(255, 255, 255, 0.09);
          border-color: rgba(255, 255, 255, 0.28);
          transform: translateY(-2px);
          color: white;
        }

        /* Stats Strip */
        .stats-strip {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
          gap: 16px;
          max-width: 1050px;
          margin: 35px auto 75px;
          padding: 0 24px;
          position: relative;
          z-index: 10;
        }

        .stat-box {
          background: rgba(13, 20, 36, 0.65);
          border: 1px solid rgba(255, 255, 255, 0.07);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          padding: 22px 18px;
          border-radius: 14px;
          text-align: center;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .stat-box:hover {
          border-color: rgba(96, 165, 250, 0.35);
          transform: translateY(-3px);
          box-shadow: 0 10px 24px -6px rgba(0, 0, 0, 0.45);
        }

        .stat-number {
          font-size: 27px;
          font-weight: 800;
          color: #f1f5f9;
          margin-bottom: 5px;
          letter-spacing: -0.5px;
        }

        .stat-label {
          font-size: 11.5px;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 1px;
          font-weight: 600;
        }

        /* Section Layout */
        .section-wrap {
          max-width: 1140px;
          margin: 0 auto;
          padding: 50px 24px 90px;
          position: relative;
          z-index: 10;
        }

        .section-header {
          text-align: center;
          margin-bottom: 48px;
        }

        .section-eyebrow {
          color: #38bdf8;
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 10px;
        }

        .section-title {
          font-size: clamp(28px, 3.8vw, 40px);
          font-weight: 800;
          letter-spacing: -0.025em;
          margin: 0 0 14px;
        }

        .section-desc {
          color: #94a3b8;
          max-width: 620px;
          margin: 0 auto;
          font-size: 15.5px;
          line-height: 1.6;
        }

        /* Workflow Grid */
        .workflow-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(310px, 1fr));
          gap: 22px;
        }

        .workflow-card {
          background: rgba(11, 18, 33, 0.65);
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 16px;
          padding: 26px;
          position: relative;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          backdrop-filter: blur(10px);
        }

        .workflow-card:hover {
          transform: translateY(-4px);
          border-color: rgba(96, 165, 250, 0.4);
          box-shadow: 0 16px 36px -8px rgba(0, 0, 0, 0.55), 0 0 20px rgba(59, 130, 246, 0.12);
        }

        .card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 18px;
        }

        .step-pill {
          font-size: 10.5px;
          font-weight: 800;
          padding: 3px 9px;
          border-radius: 6px;
          background: rgba(255, 255, 255, 0.06);
          color: #94a3b8;
          border: 1px solid rgba(255, 255, 255, 0.08);
          letter-spacing: 0.5px;
        }

        .card-icon {
          font-size: 26px;
        }

        .card-title {
          font-size: 18px;
          font-weight: 700;
          margin: 0 0 9px;
          color: #f8fafc;
        }

        .card-desc {
          font-size: 13.5px;
          line-height: 1.6;
          color: #94a3b8;
          margin: 0;
        }

        /* Tech Architecture Section */
        .arch-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 18px;
          margin-top: 36px;
        }

        .arch-card {
          background: rgba(10, 16, 30, 0.7);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 14px;
          padding: 22px;
          transition: border-color 0.25s ease;
        }

        .arch-card:hover {
          border-color: rgba(96, 165, 250, 0.3);
        }

        .arch-tag {
          font-size: 10.5px;
          font-weight: 700;
          color: #38bdf8;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 7px;
        }

        .arch-card h4 {
          margin: 0 0 9px;
          font-size: 17px;
          font-weight: 700;
        }

        .arch-card p {
          margin: 0;
          font-size: 13px;
          color: #94a3b8;
          line-height: 1.6;
        }

        /* Live Preview Card */
        .preview-box {
          background: rgba(8, 13, 26, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.09);
          border-radius: 18px;
          padding: 28px;
          margin-top: 36px;
          box-shadow: 0 20px 48px rgba(0, 0, 0, 0.55);
        }

        .preview-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
          margin-bottom: 20px;
        }

        .live-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(34, 197, 94, 0.12);
          border: 1px solid rgba(34, 197, 94, 0.3);
          color: #4ade80;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
        }

        .live-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #22c55e;
          animation: radarDot 1.6s infinite;
        }

        /* Footer */
        .footer {
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          background: #03060d;
          padding: 38px 6%;
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          font-size: 13px;
          color: #64748b;
        }

        .footer a {
          color: #94a3b8;
          text-decoration: none;
          transition: color 0.2s;
        }

        .footer a:hover {
          color: #ffffff;
        }
      `}</style>

      {/* Floating Ambient Glows */}
      <div className="glow-orb glow-red" />
      <div className="glow-orb glow-blue" />
      <div className="glow-orb glow-purple" />

      {/* Navigation */}
      <nav className="navbar">
        <div className="logo-wrap" onClick={() => router.push("/")}>
          <div className="logo-icon emergency-pulse">🚨</div>
          <span className="logo-text">ResQAI Operations</span>
        </div>

        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <button
            onClick={() => router.push("/login")}
            className="btn-secondary"
            style={{ padding: "8px 18px", fontSize: "14px" }}
          >
            Sign In
          </button>
          <button
            onClick={() => router.push("/signup")}
            className="btn-primary"
            style={{ padding: "8px 18px", fontSize: "14px" }}
          >
            Register
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-aura" />

        <div className="pill-badge">
          <span className="dot" />
          AUTONOMOUS MULTI-AGENT EMERGENCY DISPATCH SYSTEM
        </div>

        <h1 className="hero-title">
          Smarter decisions
          <br />
          <span className="hero-title-gradient">when every second matters.</span>
        </h1>

        <p className="hero-desc">
          ResQAI orchestrates LangGraph multi-agent cognitive triage, dynamic Haversine resource
          selection, and automated hospital routing into a unified, zero-collision emergency
          coordination platform.
        </p>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "16px",
            flexWrap: "wrap",
            position: "relative",
            zIndex: 5,
          }}
        >
          <button
            onClick={() => router.push("/user/report")}
            className="btn-primary"
          >
            <span className="emergency-pulse">🚨</span> Report an Emergency
          </button>
          <button
            onClick={() => router.push("/login")}
            className="btn-secondary"
          >
            🛡️ Command Center Login
          </button>
        </div>
      </section>

      {/* Stats Strip */}
      <div className="stats-strip">
        <div className="stat-box">
          <div className="stat-number" style={{ color: "#ef4444" }}>&lt; 500ms</div>
          <div className="stat-label">AI Triage Latency</div>
        </div>
        <div className="stat-box">
          <div className="stat-number" style={{ color: "#38bdf8" }}>100%</div>
          <div className="stat-label">Concurrency Safe</div>
        </div>
        <div className="stat-box">
          <div className="stat-number" style={{ color: "#4ade80" }}>8-Sec</div>
          <div className="stat-label">Telemetry Sync Loop</div>
        </div>
        <div className="stat-box">
          <div className="stat-number" style={{ color: "#a855f7" }}>Multi-Agent</div>
          <div className="stat-label">LangGraph Pipeline</div>
        </div>
      </div>

      {/* 6-Step Multi-Agent Autonomous Workflow */}
      <section className="section-wrap">
        <div className="section-header">
          <div className="section-eyebrow">Autonomous Lifecycle</div>
          <h2 className="section-title">End-to-End Emergency Pipeline</h2>
          <p className="section-desc">
            From the instant an incident is reported through dispatch execution and completion,
            every step is verified by autonomous agents and human dispatch commanders.
          </p>
        </div>

        <div className="workflow-grid">
          {workflowSteps.map((step) => (
            <div key={step.step} className="workflow-card">
              <div className="card-top">
                <span className="step-pill">STAGE {step.step}</span>
                <span className={`card-icon ${step.iconClass}`}>{step.icon}</span>
              </div>
              <div style={{ color: step.color, fontSize: "11.5px", fontWeight: "700", textTransform: "uppercase", marginBottom: "6px", letterSpacing: "0.5px" }}>
                {step.badge}
              </div>
              <h3 className="card-title">{step.title}</h3>
              <p className="card-desc">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Architecture & Engineering Stack */}
      <section className="section-wrap" style={{ paddingTop: 0 }}>
        <div className="section-header">
          <div className="section-eyebrow">Full-Stack Architecture</div>
          <h2 className="section-title">Production Engineering Stack</h2>
          <p className="section-desc">
            Engineered with strict separation of concerns, enterprise security, and fault tolerance.
          </p>
        </div>

        <div className="arch-grid">
          <div className="arch-card">
            <div className="arch-tag">Backend Core</div>
            <h4>Spring Boot 4.1 & Java 21</h4>
            <p>
              Stateless JWT authentication filter with structured diagnostic logging, role-based
              access controls (USER / ADMIN), and strict CORS origin isolation.
            </p>
          </div>

          <div className="arch-card">
            <div className="arch-tag">AI Orchestration</div>
            <h4>FastAPI + LangGraph</h4>
            <p>
              Autonomous multi-agent graph running triage, emergency resource allocation, and hospital
              routing powered by Google Gemini with DB constraint validation.
            </p>
          </div>

          <div className="arch-card">
            <div className="arch-tag">Persistence Layer</div>
            <h4>Neon Serverless PostgreSQL</h4>
            <p>
              Optimistic locking via <code>@Version</code> prevents double-dispatch race conditions
              when multiple dispatch commanders act simultaneously.
            </p>
          </div>

          <div className="arch-card">
            <div className="arch-tag">Frontend Client</div>
            <h4>Next.js 16 & React 19</h4>
            <p>
              Live 8-second polling lifecycle, geolocation auto-fill, dynamic step-timeline visualizers,
              and seamless cold-start handling for serverless services.
            </p>
          </div>
        </div>

        {/* Live Simulation Preview Card */}
        <div className="preview-box">
          <div className="preview-header">
            <div>
              <span style={{ fontSize: "12px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "1px", fontWeight: "600" }}>
                Live Command Preview
              </span>
              <h3 style={{ margin: "4px 0 0", fontSize: "18px", fontWeight: "700" }}>
                Multi-Agent Dispatch Overview
              </h3>
            </div>
            <span className="live-badge">
              <span className="live-dot" />
              TELEMETRY CONNECTED
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "15px" }}>
            <div style={{ background: "rgba(255,255,255,0.03)", padding: "14px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ fontSize: "12px", color: "#64748b" }}>Primary Fleet</div>
              <div style={{ fontSize: "15px", fontWeight: "700", marginTop: "4px" }}>AMBULANCE / FIRE / POLICE</div>
            </div>
            <div style={{ background: "rgba(255,255,255,0.03)", padding: "14px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ fontSize: "12px", color: "#64748b" }}>Distance Metric</div>
              <div style={{ fontSize: "15px", fontWeight: "700", marginTop: "4px" }}>Haversine Great-Circle</div>
            </div>
            <div style={{ background: "rgba(255,255,255,0.03)", padding: "14px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ fontSize: "12px", color: "#64748b" }}>Dispatch State</div>
              <div style={{ fontSize: "15px", fontWeight: "700", marginTop: "4px", color: "#4ade80" }}>ACID Versioned (0 Conflicts)</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div>
          <strong>ResQAI</strong> — Emergency Response Platform &copy; {new Date().getFullYear()}
        </div>
        <div style={{ display: "flex", gap: "20px" }}>
          <span style={{ color: "#4ade80", display: "flex", alignItems: "center", gap: "6px" }}>
            ● All Systems Operational
          </span>
          <a href="#privacy" onClick={(e) => { e.preventDefault(); alert("ResQAI Privacy Policy: Emergency coordinates and incident telemetry are used solely for real-time dispatch and routing."); }}>
            Privacy
          </a>
          <a href="#terms" onClick={(e) => { e.preventDefault(); alert("ResQAI Terms: For life-threatening emergencies, always dial primary emergency response services directly."); }}>
            Terms
          </a>
        </div>
      </footer>
    </main>
  );
}