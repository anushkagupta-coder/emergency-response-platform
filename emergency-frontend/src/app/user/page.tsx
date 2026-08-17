"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Incident {
    id: number;
    type: string;
    severity: string;
    latitude: number;
    longitude: number;
    peopleAffected: number;
    description: string;
    status: string;
    createdAt: string;
}

export default function UserDashboard() {

    const router = useRouter();

    const [incidents, setIncidents] = useState<Incident[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [name, setName] = useState("User");

    // ============================================================
    // LOAD USER + INCIDENTS
    // ============================================================

    useEffect(() => {

        const token = localStorage.getItem("token");
        const role = localStorage.getItem("role");
        const storedName = localStorage.getItem("name");

        if (storedName) {
            setName(storedName);
        }

        // --------------------------------------------------------
        // Not logged in
        // --------------------------------------------------------

        if (!token) {
            router.push("/login");
            return;
        }

        // --------------------------------------------------------
        // USER dashboard should only be accessible to USER
        // --------------------------------------------------------

        if (role !== "USER") {
            router.push("/admin");
            return;
        }

        fetchIncidents(token);

    }, [router]);


    // ============================================================
    // FETCH MY INCIDENTS
    // ============================================================

    const fetchIncidents = async (token: string) => {

        try {

            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:8080/api/incidents/my",
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            if (!response.ok) {

                if (response.status === 401) {
                    localStorage.clear();
                    router.push("/login");
                    return;
                }

                throw new Error(
                    "Failed to fetch your incidents"
                );
            }

            const data: Incident[] =
                await response.json();

            setIncidents(data);

        } catch (error) {

            console.error(
                "Error fetching incidents:",
                error
            );

            setError(
                "Unable to load your incidents."
            );

        } finally {

            setLoading(false);
        }
    };


    // ============================================================
    // REFRESH
    // ============================================================

    const refreshIncidents = () => {

        const token =
            localStorage.getItem("token");

        if (token) {
            fetchIncidents(token);
        }
    };


    // ============================================================
    // LOGOUT
    // ============================================================

    const logout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("name");
        localStorage.removeItem("email");

        router.push("/login");
    };


    // ============================================================
    // COUNTS
    // ============================================================

    const activeCount =
        incidents.filter(
            (incident) =>
                incident.status === "ACTIVE"
        ).length;


    const highSeverityCount =
        incidents.filter(
            (incident) =>
                incident.severity === "HIGH" ||
                incident.severity === "CRITICAL"
        ).length;


    const totalPeopleAffected =
        incidents.reduce(
            (total, incident) =>
                total + incident.peopleAffected,
            0
        );


    // ============================================================
    // HELPERS
    // ============================================================

    const getSeverityColor = (
        severity: string
    ) => {

        switch (severity) {

            case "CRITICAL":
                return "#ef4444";

            case "HIGH":
                return "#f97316";

            case "MEDIUM":
                return "#eab308";

            case "LOW":
                return "#22c55e";

            default:
                return "#94a3b8";
        }
    };


    const getStatusColor = (
        status: string
    ) => {

        switch (status) {

            case "ACTIVE":
                return "#22c55e";

            case "RESOLVED":
                return "#60a5fa";

            case "CLOSED":
                return "#94a3b8";

            default:
                return "#eab308";
        }
    };


    const formatDate = (
        date: string
    ) => {

        try {

            return new Date(date)
                .toLocaleString();

        } catch {

            return date;
        }
    };


    // ============================================================
    // UI
    // ============================================================

    return (

        <main
            style={{
                minHeight: "100vh",
                background: "#080b12",
                color: "white"
            }}
        >

            {/* ================================================= */}
            {/* HEADER */}
            {/* ================================================= */}

            <header
                style={{
                    padding: "25px 40px",
                    borderBottom:
                        "1px solid #263247",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                }}
            >

                <div>

                    <h1
                        style={{
                            margin: 0
                        }}
                    >
                        🚨 Emergency Response
                    </h1>

                    <p
                        style={{
                            color: "#8fa0b8",
                            marginTop: "6px"
                        }}
                    >
                        Citizen Dashboard
                    </p>

                </div>


                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "20px"
                    }}
                >

                    <span>
                        👤 {name}
                    </span>

                    <button
                        onClick={logout}
                        style={{
                            padding: "9px 16px",
                            borderRadius: "7px",
                            border:
                                "1px solid #334155",
                            background: "#111722",
                            color: "white",
                            cursor: "pointer"
                        }}
                    >
                        Logout
                    </button>

                </div>

            </header>


            {/* ================================================= */}
            {/* MAIN CONTENT */}
            {/* ================================================= */}

            <section
                style={{
                    padding: "40px",
                    maxWidth: "1200px",
                    margin: "auto"
                }}
            >

                {/* ================================================= */}
                {/* WELCOME */}
                {/* ================================================= */}

                <div>

                    <h2>
                        Welcome, {name} 👋
                    </h2>

                    <p
                        style={{
                            color: "#8fa0b8"
                        }}
                    >
                        Report an emergency and track
                        its response status.
                    </p>

                </div>


                {/* ================================================= */}
                {/* ACTION BUTTONS */}
                {/* ================================================= */}

                <div
                    style={{
                        display: "flex",
                        gap: "12px",
                        marginTop: "25px"
                    }}
                >

                    <button
                        onClick={() =>
                            router.push(
                                "/user/report"
                            )
                        }
                        style={{
                            padding:
                                "14px 22px",
                            borderRadius: "8px",
                            border: "none",
                            background:
                                "#dc2626",
                            color: "white",
                            fontSize: "16px",
                            fontWeight: "600",
                            cursor: "pointer"
                        }}
                    >
                        🚨 Report an Emergency
                    </button>


                    <button
                        onClick={
                            refreshIncidents
                        }
                        style={{
                            padding:
                                "14px 22px",
                            borderRadius: "8px",
                            border:
                                "1px solid #334155",
                            background:
                                "#111722",
                            color: "white",
                            fontSize: "15px",
                            cursor: "pointer"
                        }}
                    >
                        🔄 Refresh
                    </button>

                </div>


                {/* ================================================= */}
                {/* SUMMARY CARDS */}
                {/* ================================================= */}

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(3, 1fr)",
                        gap: "20px",
                        marginTop: "40px"
                    }}
                >

                    {/* Total Reports */}

                    <div
                        style={{
                            padding: "25px",
                            borderRadius: "12px",
                            border:
                                "1px solid #263247",
                            background:
                                "#111722"
                        }}
                    >

                        <p
                            style={{
                                color: "#8fa0b8",
                                margin: 0
                            }}
                        >
                            📋 Total Reports
                        </p>

                        <h2
                            style={{
                                marginTop: "12px",
                                fontSize: "32px"
                            }}
                        >
                            {incidents.length}
                        </h2>

                    </div>


                    {/* Active */}

                    <div
                        style={{
                            padding: "25px",
                            borderRadius: "12px",
                            border:
                                "1px solid #263247",
                            background:
                                "#111722"
                        }}
                    >

                        <p
                            style={{
                                color: "#8fa0b8",
                                margin: 0
                            }}
                        >
                            🟢 Active Incidents
                        </p>

                        <h2
                            style={{
                                marginTop: "12px",
                                fontSize: "32px"
                            }}
                        >
                            {activeCount}
                        </h2>

                    </div>


                    {/* People affected */}

                    <div
                        style={{
                            padding: "25px",
                            borderRadius: "12px",
                            border:
                                "1px solid #263247",
                            background:
                                "#111722"
                        }}
                    >

                        <p
                            style={{
                                color: "#8fa0b8",
                                margin: 0
                            }}
                        >
                            👥 People Affected
                        </p>

                        <h2
                            style={{
                                marginTop: "12px",
                                fontSize: "32px"
                            }}
                        >
                            {totalPeopleAffected}
                        </h2>

                    </div>

                </div>


                {/* ================================================= */}
                {/* HIGH PRIORITY ALERT */}
                {/* ================================================= */}

                {highSeverityCount > 0 && (

                    <div
                        style={{
                            marginTop: "25px",
                            padding: "18px 20px",
                            borderRadius: "10px",
                            background:
                                "#351316",
                            border:
                                "1px solid #7f1d1d"
                        }}
                    >

                        ⚠️ You have{" "}
                        <strong>
                            {highSeverityCount}
                        </strong>{" "}
                        high-priority incident
                        {highSeverityCount > 1
                            ? "s"
                            : ""}.

                    </div>

                )}


                {/* ================================================= */}
                {/* MY INCIDENTS */}
                {/* ================================================= */}

                <div
                    style={{
                        marginTop: "45px"
                    }}
                >

                    <h2>
                        📋 My Reported Incidents
                    </h2>


                    {/* Loading */}

                    {loading && (

                        <div
                            style={{
                                marginTop:
                                    "20px",
                                padding: "30px",
                                borderRadius:
                                    "10px",
                                background:
                                    "#111722",
                                border:
                                    "1px solid #263247"
                            }}
                        >
                            Loading your incidents...
                        </div>

                    )}


                    {/* Error */}

                    {!loading && error && (

                        <div
                            style={{
                                marginTop:
                                    "20px",
                                padding: "20px",
                                borderRadius:
                                    "10px",
                                background:
                                    "#351316",
                                border:
                                    "1px solid #7f1d1d",
                                color: "#fca5a5"
                            }}
                        >
                            ❌ {error}
                        </div>

                    )}


                    {/* No incidents */}

                    {!loading &&
                        !error &&
                        incidents.length === 0 && (

                            <div
                                style={{
                                    marginTop:
                                        "20px",
                                    padding: "35px",
                                    borderRadius:
                                        "12px",
                                    border:
                                        "1px solid #263247",
                                    background:
                                        "#111722",
                                    textAlign:
                                        "center"
                                }}
                            >

                                <div
                                    style={{
                                        fontSize:
                                            "40px"
                                    }}
                                >
                                    📭
                                </div>

                                <h3>
                                    No incidents yet
                                </h3>

                                <p
                                    style={{
                                        color:
                                            "#8fa0b8"
                                    }}
                                >
                                    You haven't reported
                                    any emergencies.
                                </p>

                            </div>
                        )}


                    {/* Incident list */}

                    {!loading &&
                        !error &&
                        incidents.length > 0 && (

                            <div
                                style={{
                                    display:
                                        "grid",
                                    gap: "20px",
                                    marginTop:
                                        "20px"
                                }}
                            >

                                {incidents.map(
                                    (incident) => (

                                        <div
                                            key={
                                                incident.id
                                            }
                                            style={{
                                                padding:
                                                    "25px",
                                                borderRadius:
                                                    "12px",
                                                border:
                                                    "1px solid #263247",
                                                background:
                                                    "#111722"
                                            }}
                                        >

                                            {/* Top row */}

                                            <div
                                                style={{
                                                    display:
                                                        "flex",
                                                    justifyContent:
                                                        "space-between",
                                                    alignItems:
                                                        "center"
                                                }}
                                            >

                                                <div>

                                                    <h3
                                                        style={{
                                                            margin:
                                                                0
                                                        }}
                                                    >
                                                        🚨{" "}
                                                        {
                                                            incident.type
                                                        }
                                                    </h3>

                                                    <small
                                                        style={{
                                                            color:
                                                                "#64748b"
                                                        }}
                                                    >
                                                        Incident #
                                                        {
                                                            incident.id
                                                        }
                                                    </small>

                                                </div>


                                                <span
                                                    style={{
                                                        padding:
                                                            "6px 12px",
                                                        borderRadius:
                                                            "20px",
                                                        background:
                                                            `${getStatusColor(
                                                                incident.status
                                                            )}22`,
                                                        color:
                                                            getStatusColor(
                                                                incident.status
                                                            ),
                                                        fontWeight:
                                                            "600",
                                                        fontSize:
                                                            "13px"
                                                    }}
                                                >
                                                    {
                                                        incident.status
                                                    }
                                                </span>

                                            </div>


                                            {/* Description */}

                                            <p
                                                style={{
                                                    color:
                                                        "#8fa0b8",
                                                    marginTop:
                                                        "15px"
                                                }}
                                            >
                                                {
                                                    incident.description
                                                }
                                            </p>


                                            {/* Details */}

                                            <div
                                                style={{
                                                    display:
                                                        "grid",
                                                    gridTemplateColumns:
                                                        "repeat(4, 1fr)",
                                                    gap:
                                                        "20px",
                                                    marginTop:
                                                        "20px"
                                                }}
                                            >

                                                <div>

                                                    <small
                                                        style={{
                                                            display:
                                                                "block",
                                                            color:
                                                                "#64748b"
                                                        }}
                                                    >
                                                        Severity
                                                    </small>

                                                    <strong
                                                        style={{
                                                            color:
                                                                getSeverityColor(
                                                                    incident.severity
                                                                )
                                                        }}
                                                    >
                                                        {
                                                            incident.severity
                                                        }
                                                    </strong>

                                                </div>


                                                <div>

                                                    <small
                                                        style={{
                                                            display:
                                                                "block",
                                                            color:
                                                                "#64748b"
                                                        }}
                                                    >
                                                        People Affected
                                                    </small>

                                                    <strong>
                                                        👥{" "}
                                                        {
                                                            incident.peopleAffected
                                                        }
                                                    </strong>

                                                </div>


                                                <div>

                                                    <small
                                                        style={{
                                                            display:
                                                                "block",
                                                            color:
                                                                "#64748b"
                                                        }}
                                                    >
                                                        Location
                                                    </small>

                                                    <strong
                                                        style={{
                                                            fontSize:
                                                                "13px"
                                                        }}
                                                    >
                                                        📍{" "}
                                                        {
                                                            incident.latitude
                                                        }
                                                        ,
                                                        {" "}
                                                        {
                                                            incident.longitude
                                                        }
                                                    </strong>

                                                </div>


                                                <div>

                                                    <small
                                                        style={{
                                                            display:
                                                                "block",
                                                            color:
                                                                "#64748b"
                                                        }}
                                                    >
                                                        Reported
                                                    </small>

                                                    <strong
                                                        style={{
                                                            fontSize:
                                                                "13px"
                                                        }}
                                                    >
                                                        {
                                                            formatDate(
                                                                incident.createdAt
                                                            )
                                                        }
                                                    </strong>

                                                </div>

                                            </div>

                                        </div>

                                    )
                                )}

                            </div>
                        )}

                </div>

            </section>

        </main>
    );
}