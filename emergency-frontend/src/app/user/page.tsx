"use client";

import API_URL from "@/lib/api";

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

interface ResponsePlan {
    id: number;
    severity: string;
    priorityScore: number;
    selectedResource: string;
    selectedHospital: string;
    conflicts: string;
    reasoning: string;
    status: string;
    createdAt: string;
    updatedAt: string;
}

export default function UserDashboard() {

    const router = useRouter();

    const [incidents, setIncidents] = useState<Incident[]>([]);
    const [plans, setPlans] = useState<Record<number, ResponsePlan>>({});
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

        loadDashboardData(token);

    }, [router]);


    // ============================================================
    // FETCH MY INCIDENTS
    // ============================================================

    const fetchIncidents = async (token: string) => {

        try {

            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_URL}/api/incidents/my`,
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
    // FETCH RESPONSE PLANS
    // ============================================================

    const fetchResponsePlans = async (
        incidentList: Incident[]
    ) => {

        const restoredPlans: Record<number, ResponsePlan> = {};

        for (const incident of incidentList) {

            try {

                const response = await fetch(
                    `${API_URL}/api/response-plans/incident/${incident.id}`
                );

                // An incident may not have a response plan yet.
                if (!response.ok) {
                    continue;
                }

                const plan: ResponsePlan =
                    await response.json();

                restoredPlans[incident.id] = plan;

            } catch (error) {

                console.log(
                    `No response plan for incident ${incident.id}`,
                    error
                );
            }
        }

        setPlans(restoredPlans);
    };


    // ============================================================
    // LOAD INCIDENTS + RESPONSE PLANS
    // ============================================================

    const loadDashboardData = async (
        token: string,
        showLoader = true
    ) => {

        try {

            if (showLoader) {
                setLoading(true);
            }

            setError("");

            const response = await fetch(
                `${API_URL}/api/incidents/my`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            if (!response.ok) {

                if (
                    response.status === 401 ||
                    response.status === 403
                ) {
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

            // Fetch the saved AI response plan for each incident.
            await fetchResponsePlans(data);

        } catch (error) {

            console.error(
                "Error loading dashboard:",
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
            loadDashboardData(token);
        }
    };


    // ============================================================
    // AUTO REFRESH
    // ============================================================

    useEffect(() => {

        const token =
            localStorage.getItem("token");

        if (!token) {
            return;
        }

        const interval = setInterval(() => {
            loadDashboardData(token, false);
        }, 10000);

        return () => {
            clearInterval(interval);
        };

    }, []);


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
    // RESPONSE STATUS HELPERS
    // ============================================================

    const getResponseStatus = (
        incident: Incident,
        plan?: ResponsePlan
    ) => {

        if (
            incident.status === "RESOLVED" ||
            incident.status === "CLOSED"
        ) {
            return {
                title: "Incident Resolved",
                message:
                    "Your emergency response has been completed.",
                icon: "âœ…",
                color: "#22c55e"
            };
        }

        if (incident.status === "DISPATCHED") {
            return {
                title: "Help Is On The Way",
                message: plan?.selectedResource
                    ? `${plan.selectedResource} has been dispatched to your location.`
                    : "An emergency response resource has been dispatched to your location.",
                icon: "ðŸš‘",
                color: "#60a5fa"
            };
        }

        if (incident.status === "IN_PROGRESS") {
            return {
                title: "Response In Progress",
                message:
                    "Emergency responders are currently handling your incident.",
                icon: "ðŸš¨",
                color: "#f59e0b"
            };
        }

        if (plan?.status === "APPROVED") {
            return {
                title: "Response Plan Approved",
                message: plan.selectedResource
                    ? `${plan.selectedResource} has been selected and is ready for dispatch.`
                    : "Your emergency response plan has been approved.",
                icon: "âœ…",
                color: "#22c55e"
            };
        }

        if (plan?.status === "REJECTED") {
            return {
                title: "Response Plan Rejected",
                message:
                    "The response plan was rejected and requires further review.",
                icon: "âŒ",
                color: "#ef4444"
            };
        }

        if (plan) {
            return {
                title: "AI Analysis Completed",
                message:
                    "Your emergency has been analyzed and is waiting for response-team approval.",
                icon: "ðŸ¤–",
                color: "#a78bfa"
            };
        }

        return {
            title: "Report Received",
            message:
                "Your emergency report has been received. The response team is reviewing it.",
            icon: "â³",
            color: "#f59e0b"
        };
    };


    const isPlanApproved = (plan?: ResponsePlan) =>
        plan?.status === "APPROVED";


    const isDispatched = (incident: Incident) =>
        incident.status === "DISPATCHED" ||
        incident.status === "IN_PROGRESS" ||
        incident.status === "RESOLVED" ||
        incident.status === "CLOSED";


    const isInProgress = (incident: Incident) =>
        incident.status === "IN_PROGRESS" ||
        incident.status === "RESOLVED" ||
        incident.status === "CLOSED";


    const isResolved = (incident: Incident) =>
        incident.status === "RESOLVED" ||
        incident.status === "CLOSED";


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
                        ðŸš¨ Emergency Response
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
                        ðŸ‘¤ {name}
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
                        Welcome, {name} ðŸ‘‹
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
                        ðŸš¨ Report an Emergency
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
                        ðŸ”„ Refresh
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
                            ðŸ“‹ Total Reports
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
                            ðŸŸ¢ Active Incidents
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
                            ðŸ‘¥ People Affected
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

                        âš ï¸ You have{" "}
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
                        ðŸ“‹ My Reported Incidents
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
                            âŒ {error}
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
                                    ðŸ“­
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
                                                        ðŸš¨{" "}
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
                                                        ðŸ‘¥{" "}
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
                                                        ðŸ“{" "}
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


                                            {/* ================================================= */}
                                            {/* RESPONSE STATUS */}
                                            {/* ================================================= */}

                                            {(() => {

                                                const plan =
                                                    plans[incident.id];

                                                const responseStatus =
                                                    getResponseStatus(
                                                        incident,
                                                        plan
                                                    );

                                                return (
                                                    <div
                                                        style={{
                                                            marginTop: "25px",
                                                            padding: "20px",
                                                            borderRadius: "12px",
                                                            background:
                                                                "#0b111c",
                                                            border:
                                                                `1px solid ${responseStatus.color}55`
                                                        }}
                                                    >

                                                        {/* Current status */}

                                                        <div
                                                            style={{
                                                                display:
                                                                    "flex",
                                                                alignItems:
                                                                    "center",
                                                                gap: "12px"
                                                            }}
                                                        >

                                                            <div
                                                                style={{
                                                                    width:
                                                                        "42px",
                                                                    height:
                                                                        "42px",
                                                                    borderRadius:
                                                                        "50%",
                                                                    display:
                                                                        "flex",
                                                                    alignItems:
                                                                        "center",
                                                                    justifyContent:
                                                                        "center",
                                                                    background:
                                                                        `${responseStatus.color}18`,
                                                                    fontSize:
                                                                        "20px"
                                                                }}
                                                            >
                                                                {
                                                                    responseStatus.icon
                                                                }
                                                            </div>

                                                            <div>

                                                                <div
                                                                    style={{
                                                                        color:
                                                                        responseStatus.color,
                                                                        fontWeight:
                                                                            "700",
                                                                        fontSize:
                                                                            "17px"
                                                                    }}
                                                                >
                                                                    {
                                                                        responseStatus.title
                                                                    }
                                                                </div>

                                                                <div
                                                                    style={{
                                                                        color:
                                                                            "#94a3b8",
                                                                        fontSize:
                                                                            "13px",
                                                                        marginTop:
                                                                            "4px"
                                                                    }}
                                                                >
                                                                    {
                                                                        responseStatus.message
                                                                    }
                                                                </div>

                                                            </div>

                                                        </div>


                                                        {/* AI response plan */}

                                                        {plan && (

                                                            <div
                                                                style={{
                                                                    marginTop:
                                                                        "20px",
                                                                    padding:
                                                                        "16px",
                                                                    borderRadius:
                                                                        "10px",
                                                                    background:
                                                                        "rgba(124,58,237,0.08)",
                                                                    border:
                                                                        "1px solid rgba(167,139,250,0.2)"
                                                                }}
                                                            >

                                                                <div
                                                                    style={{
                                                                        color:
                                                                            "#c4b5fd",
                                                                        fontWeight:
                                                                            "700",
                                                                        marginBottom:
                                                                            "14px"
                                                                    }}
                                                                >
                                                                    ðŸ¤– AI Response Plan
                                                                </div>


                                                                <div
                                                                    style={{
                                                                        display:
                                                                            "grid",
                                                                        gridTemplateColumns:
                                                                            "repeat(4, 1fr)",
                                                                        gap:
                                                                            "15px"
                                                                    }}
                                                                >

                                                                    <div>

                                                                        <small
                                                                            style={{
                                                                                color:
                                                                                    "#64748b",
                                                                                display:
                                                                                    "block"
                                                                            }}
                                                                        >
                                                                            Priority Score
                                                                        </small>

                                                                        <strong>
                                                                            {
                                                                                plan.priorityScore
                                                                            }
                                                                        </strong>

                                                                    </div>


                                                                    <div>

                                                                        <small
                                                                            style={{
                                                                                color:
                                                                                    "#64748b",
                                                                                display:
                                                                                    "block"
                                                                            }}
                                                                        >
                                                                            Resource
                                                                        </small>

                                                                        <strong>
                                                                            {
                                                                                plan.selectedResource ||
                                                                                "Not selected"
                                                                            }
                                                                        </strong>

                                                                    </div>


                                                                    <div>

                                                                        <small
                                                                            style={{
                                                                                color:
                                                                                    "#64748b",
                                                                                display:
                                                                                    "block"
                                                                            }}
                                                                        >
                                                                            Hospital
                                                                        </small>

                                                                        <strong>
                                                                            {
                                                                                plan.selectedHospital ||
                                                                                "Not selected"
                                                                            }
                                                                        </strong>

                                                                    </div>


                                                                    <div>

                                                                        <small
                                                                            style={{
                                                                                color:
                                                                                    "#64748b",
                                                                                display:
                                                                                    "block"
                                                                            }}
                                                                        >
                                                                            Plan Status
                                                                        </small>

                                                                        <strong>
                                                                            {
                                                                                plan.status
                                                                            }
                                                                        </strong>

                                                                    </div>

                                                                </div>


                                                                {plan.reasoning && (

                                                                    <p
                                                                        style={{
                                                                            color:
                                                                                "#94a3b8",
                                                                            fontSize:
                                                                                "13px",
                                                                            lineHeight:
                                                                                "1.6",
                                                                            margin:
                                                                                "15px 0 0"
                                                                        }}
                                                                    >
                                                                        {
                                                                            plan.reasoning
                                                                        }
                                                                    </p>

                                                                )}

                                                            </div>

                                                        )}


                                                        {/* ================================================= */}
                                                        {/* RESPONSE TIMELINE */}
                                                        {/* ================================================= */}

                                                        <div
                                                            style={{
                                                                marginTop:
                                                                    "22px"
                                                            }}
                                                        >

                                                            <div
                                                                style={{
                                                                    fontWeight:
                                                                        "700",
                                                                    marginBottom:
                                                                        "18px"
                                                                }}
                                                            >
                                                                ðŸ“ Response Timeline
                                                            </div>


                                                            <TimelineStep
                                                                title="Emergency Reported"
                                                                done={true}
                                                            />

                                                            <TimelineStep
                                                                title="AI Analysis Completed"
                                                                done={Boolean(plan)}
                                                            />

                                                            <TimelineStep
                                                                title={
                                                                    plan?.selectedResource
                                                                        ? `Resource Selected â€” ${plan.selectedResource}`
                                                                        : "Resource Selection"
                                                                }
                                                                done={Boolean(
                                                                    plan &&
                                                                    plan.selectedResource &&
                                                                    isPlanApproved(
                                                                        plan
                                                                    )
                                                                )}
                                                            />

                                                            <TimelineStep
                                                                title="Emergency Resource Dispatched"
                                                                done={isDispatched(
                                                                    incident
                                                                )}
                                                            />

                                                            <TimelineStep
                                                                title="Response In Progress"
                                                                done={isInProgress(
                                                                    incident
                                                                )}
                                                            />

                                                            <TimelineStep
                                                                title="Incident Resolved"
                                                                done={isResolved(
                                                                    incident
                                                                )}
                                                                last
                                                            />

                                                        </div>

                                                    </div>
                                                );
                                            })()}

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

function TimelineStep({
                          title,
                          done,
                          last = false
                      }: {
    title: string;
    done: boolean;
    last?: boolean;
}) {
    return (
        <div
            style={{
                display: "flex",
                gap: "12px",
                minHeight: last ? "30px" : "48px"
            }}
        >

            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center"
                }}
            >

                <div
                    style={{
                        width: "25px",
                        height: "25px",
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background:
                            done
                                ? "#16a34a"
                                : "#1e293b",
                        border:
                            done
                                ? "none"
                                : "1px solid #334155",
                        color:
                            done
                                ? "white"
                                : "#64748b",
                        fontSize: "12px",
                        fontWeight: "700"
                    }}
                >
                    {done ? "âœ“" : "â—‹"}
                </div>


                {!last && (
                    <div
                        style={{
                            width: "2px",
                            flex: 1,
                            background:
                                done
                                    ? "#166534"
                                    : "#1e293b",
                            marginTop: "3px"
                        }}
                    />
                )}

            </div>


            <div
                style={{
                    paddingTop: "3px",
                    color:
                        done
                            ? "#e2e8f0"
                            : "#64748b",
                    fontSize: "13px",
                    fontWeight:
                        done
                            ? "600"
                            : "400"
                }}
            >
                {title}
            </div>

        </div>
    );
}




