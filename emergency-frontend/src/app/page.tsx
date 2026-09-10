"use client";

import { useRouter } from "next/navigation";

export default function HomePage() {
    const router = useRouter();

    return (
        <main
            style={{
                minHeight: "100vh",
                background: "#080b12",
                color: "white",
                fontFamily: "Arial, sans-serif",
            }}
        >
            {/* NAVBAR */}
            <nav
                style={{
                    height: "72px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0 7%",
                    borderBottom: "1px solid #1e293b",
                    background: "#080b12",
                }}
            >
                {/* LOGO */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        fontSize: "19px",
                        fontWeight: "800",
                    }}
                >
                    <div
                        style={{
                            width: "38px",
                            height: "38px",
                            borderRadius: "9px",
                            background: "#dc2626",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "13px",
                            fontWeight: "900",
                        }}
                    >
                        ER
                    </div>

                    Emergency Response
                </div>

                {/* NAV BUTTONS */}
                <div
                    style={{
                        display: "flex",
                        gap: "10px",
                    }}
                >
                    <button
                        onClick={() => router.push("/login")}
                        style={secondaryButton}
                    >
                        Sign In
                    </button>

                    <button
                        onClick={() => router.push("/signup")}
                        style={primaryButton}
                    >
                        Create Account
                    </button>
                </div>
            </nav>

            {/* HERO */}
            <section
                style={{
                    maxWidth: "1000px",
                    margin: "0 auto",
                    padding: "110px 25px 90px",
                    textAlign: "center",
                }}
            >
                <div
                    style={{
                        display: "inline-block",
                        padding: "8px 14px",
                        borderRadius: "30px",
                        border: "1px solid #1e40af",
                        background: "rgba(37,99,235,0.1)",
                        color: "#60a5fa",
                        fontSize: "12px",
                        fontWeight: "700",
                        letterSpacing: "1.5px",
                        marginBottom: "25px",
                    }}
                >
                    EMERGENCY OPERATIONS PLATFORM
                </div>

                <h1
                    style={{
                        fontSize: "clamp(42px, 7vw, 72px)",
                        lineHeight: "1.05",
                        margin: "0 auto 25px",
                        fontWeight: "800",
                    }}
                >
                    Smarter decisions
                    <br />
                    when every second matters.
                </h1>

                <p
                    style={{
                        maxWidth: "680px",
                        margin: "0 auto",
                        color: "#94a3b8",
                        fontSize: "18px",
                        lineHeight: "1.7",
                    }}
                >
                    An AI-assisted emergency management platform for
                    reporting incidents, coordinating emergency resources,
                    selecting hospitals, and generating intelligent
                    response plans.
                </p>

                {/* HERO BUTTONS */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        gap: "14px",
                        marginTop: "38px",
                        flexWrap: "wrap",
                    }}
                >
                    <button
                        onClick={() => router.push("/login")}
                        style={{
                            ...primaryButton,
                            padding: "14px 30px",
                            fontSize: "16px",
                        }}
                    >
                        Sign In
                    </button>

                    <button
                        onClick={() => router.push("/signup")}
                        style={{
                            ...secondaryButton,
                            padding: "14px 30px",
                            fontSize: "16px",
                        }}
                    >
                        Create Account
                    </button>
                </div>
            </section>

            {/* FEATURES */}
            <section
                style={{
                    maxWidth: "1050px",
                    margin: "0 auto",
                    padding: "0 25px 100px",
                }}
            >
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: "18px",
                    }}
                >
                    <Feature
                        number="01"
                        title="Incident Reporting"
                        description="Report emergencies with location, severity, description and people affected."
                    />

                    <Feature
                        number="02"
                        title="Resource Coordination"
                        description="Monitor emergency units and their current availability."
                    />

                    <Feature
                        number="03"
                        title="AI Decision Support"
                        description="AI-assisted triage, resource allocation and hospital selection."
                    />

                    <Feature
                        number="04"
                        title="Response Planning"
                        description="Generate, review and approve intelligent emergency response plans."
                    />
                </div>
            </section>

            {/* FOOTER */}
            <footer
                style={{
                    borderTop: "1px solid #1e293b",
                    padding: "25px",
                    textAlign: "center",
                    color: "#64748b",
                    fontSize: "13px",
                }}
            >
                Emergency Response Platform
            </footer>
        </main>
    );
}

function Feature({
                     number,
                     title,
                     description,
                 }: {
    number: string;
    title: string;
    description: string;
}) {
    return (
        <div
            style={{
                padding: "25px",
                borderRadius: "14px",
                background: "#111722",
                border: "1px solid #263247",
            }}
        >
            <div
                style={{
                    width: "38px",
                    height: "38px",
                    borderRadius: "9px",
                    background: "#172554",
                    color: "#60a5fa",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "11px",
                    fontWeight: "800",
                    marginBottom: "20px",
                }}
            >
                {number}
            </div>

            <h3
                style={{
                    margin: "0 0 10px",
                    fontSize: "17px",
                }}
            >
                {title}
            </h3>

            <p
                style={{
                    margin: 0,
                    color: "#8fa0b8",
                    lineHeight: "1.6",
                    fontSize: "14px",
                }}
            >
                {description}
            </p>
        </div>
    );
}

const primaryButton: React.CSSProperties = {
    padding: "10px 20px",
    borderRadius: "8px",
    border: "none",
    background: "#2563eb",
    color: "white",
    cursor: "pointer",
    fontWeight: "700",
};

const secondaryButton: React.CSSProperties = {
    padding: "10px 20px",
    borderRadius: "8px",
    border: "1px solid #334155",
    background: "transparent",
    color: "white",
    cursor: "pointer",
    fontWeight: "600",
};