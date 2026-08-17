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

interface AIResult {
    incident_id?: number;
    status?: string;

    triage?: {
        severity?: string;
        priority_score?: number;
        people_at_risk?: number;
        reasoning?: string;
    };

    resource?: {
        selected_resource?: string;
        resource_type?: string;
        reasoning?: string;
    };

    hospital?: {
        selected_hospital?: string;
        reasoning?: string;
    };

    conflicts?: string[];

    response_plan?: {
        status?: string;
    };
}

interface DispatchedResource {
    id: number;
    resourceCode: string;
    type: string;
    status: string;
    latitude: number;
    longitude: number;
    capacity: number;
    medicalEquipment: boolean;
}

interface EmergencyResource {
    id: number;
    resourceCode: string;
    type: string;
    status: string;
    latitude: number;
    longitude: number;
    capacity: number;
    medicalEquipment: boolean;
}

async function authFetch(
    input: RequestInfo | URL,
    init: RequestInit = {}
) {
    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("AUTH_REQUIRED");
    }

    const headers = new Headers(init.headers || {});
    headers.set("Authorization", `Bearer ${token}`);

    return fetch(input, {
        ...init,
        headers,
    });
}

export default function AdminPage() {

    const router = useRouter();

    const [incidents, setIncidents] = useState<Incident[]>([]);
    const [loading, setLoading] = useState(true);
    const [resources, setResources] = useState<EmergencyResource[]>([]);
    const [analyzingId, setAnalyzingId] =
        useState<number | null>(null);

    const [actionId, setActionId] =
        useState<number | null>(null);

    const [aiResults, setAiResults] =
        useState<Record<number, AIResult>>({});

    const [dispatchingId, setDispatchingId] =
        useState<number | null>(null);

    const [dispatchedResources, setDispatchedResources] =
        useState<Record<number, DispatchedResource>>({});

    // =====================================================
    // FETCH INCIDENTS
    // =====================================================

    const fetchIncidents = async () => {

        try {

            setLoading(true);

            const response =
                await authFetch(
                    "http://localhost:8080/api/incidents"
                );

            if (!response.ok) {
                throw new Error(
                    `Failed to fetch incidents: ${response.status}`
                );
            }

            const data =
                await response.json();

            setIncidents(data);

        } catch (error) {

            console.error(
                "Error fetching incidents:",
                error
            );

        } finally {

            setLoading(false);
        }
    };

// =====================================================
// FETCH EMERGENCY RESOURCES
// =====================================================

    const fetchResources = async () => {

        try {

            const response =
                await authFetch(
                    "http://localhost:8080/api/resources"
                );

            if (!response.ok) {

                throw new Error(
                    `Failed to fetch resources: ${response.status}`
                );
            }

            const data =
                await response.json();

            setResources(data);

        } catch (error) {

            console.error(
                "Error fetching resources:",
                error
            );
        }
    };

// =====================================================
// FETCH SAVED RESPONSE PLANS
// =====================================================

    const fetchResponsePlans = async (
        incidentList: Incident[],
        resourceList: EmergencyResource[]
    ) => {

        const restoredPlans: Record<number, AIResult> = {};
        const restoredDispatches: Record<number, DispatchedResource> = {};

        for (const incident of incidentList) {

            try {

                const response = await authFetch(
                    `http://localhost:8080/api/response-plans/incident/${incident.id}`
                );

                // Incident may not have a response plan yet
                if (!response.ok) {
                    continue;
                }

                const plan = await response.json();

                // Convert backend ResponsePlan
                // into the AIResult structure used by the frontend

                let conflicts: string[] = [];

                if (plan.conflicts) {
                    try {
                        conflicts = JSON.parse(plan.conflicts);
                    } catch {
                        conflicts = [];
                    }
                }

                restoredPlans[incident.id] = {

                    incident_id: incident.id,

                    status: plan.status,

                    triage: {
                        severity: plan.severity,
                        priority_score: plan.priorityScore,
                        people_at_risk: incident.peopleAffected,
                        reasoning: plan.reasoning
                    },

                    resource: {
                        selected_resource: plan.selectedResource,
                        reasoning: plan.reasoning
                    },

                    hospital: {
                        selected_hospital: plan.selectedHospital,
                        reasoning: plan.reasoning
                    },

                    conflicts: conflicts,

                    response_plan: {
                        status: plan.status
                    }
                };


                // =================================================
                // RESTORE DISPATCHED RESOURCE
                // =================================================

                if (
                    plan.selectedResource &&
                    incident.status === "DISPATCHED"
                ) {

                    const resource =
                        resourceList.find(
                            (item) =>
                                item.resourceCode ===
                                plan.selectedResource
                        );

                    if (resource) {

                        restoredDispatches[incident.id] = {
                            id: resource.id,
                            resourceCode: resource.resourceCode,
                            type: resource.type,
                            status: resource.status,
                            latitude: resource.latitude,
                            longitude: resource.longitude,
                            capacity: resource.capacity,
                            medicalEquipment:
                            resource.medicalEquipment
                        };
                    }
                }

            } catch (error) {

                console.log(
                    `No saved response plan for incident ${incident.id}`
                );
            }
        }

        setAiResults(restoredPlans);
        setDispatchedResources(restoredDispatches);
    };
    // =====================================================
// LOAD ALL DASHBOARD DATA
// =====================================================

    useEffect(() => {

        const loadData = async () => {

            const token = localStorage.getItem("token");
            const role = localStorage.getItem("role");

            if (!token) {
                router.replace("/login");
                return;
            }

            if (role !== "ADMIN") {
                router.replace("/user");
                return;
            }

            try {

                setLoading(true);

                const incidentsResponse = await authFetch(
                    "http://localhost:8080/api/incidents"
                );

                if (
                    incidentsResponse.status === 401 ||
                    incidentsResponse.status === 403
                ) {
                    localStorage.clear();
                    router.replace("/login");
                    return;
                }

                if (!incidentsResponse.ok) {
                    throw new Error("Failed to fetch incidents");
                }

                const incidentData =
                    await incidentsResponse.json();

                setIncidents(incidentData);

                const resourcesResponse = await authFetch(
                    "http://localhost:8080/api/resources"
                );

                if (
                    resourcesResponse.status === 401 ||
                    resourcesResponse.status === 403
                ) {
                    localStorage.clear();
                    router.replace("/login");
                    return;
                }

                if (!resourcesResponse.ok) {
                    throw new Error("Failed to fetch resources");
                }

                const resourceData =
                    await resourcesResponse.json();

                setResources(resourceData);

                await fetchResponsePlans(
                    incidentData,
                    resourceData
                );

            } catch (error) {

                if (
                    error instanceof Error &&
                    error.message === "AUTH_REQUIRED"
                ) {
                    localStorage.clear();
                    router.replace("/login");
                    return;
                }

                console.error(
                    "Error loading dashboard:",
                    error
                );

            } finally {

                setLoading(false);
            }
        };

        loadData();

    }, [router]);

    // =====================================================
    // SEVERITY CLASS
    // =====================================================

    const getSeverityClass =
        (severity: string) => {

            switch (severity) {

                case "CRITICAL":
                    return "critical";

                case "HIGH":
                    return "high";

                case "MEDIUM":
                    return "medium";

                default:
                    return "low";
            }
        };


    // =====================================================
    // ANALYZE INCIDENT WITH AI
    // =====================================================

    const analyzeIncident =
        async (incidentId: number) => {

            try {

                setAnalyzingId(incidentId);

                const response =
                    await authFetch(
                        `http://localhost:8080/api/ai/analyze/${incidentId}`,
                        {
                            method: "POST",
                        }
                    );


                if (!response.ok) {

                    throw new Error(
                        `AI analysis failed: ${response.status}`
                    );
                }


                /*
                 * Backend may return JSON or a JSON string.
                 * Handle both safely.
                 */

                const text =
                    await response.text();

                let data: AIResult;

                try {

                    data = JSON.parse(text);

                } catch {

                    /*
                     * If Spring returned a string,
                     * try parsing the string itself.
                     */

                    data = JSON.parse(
                        text.replace(/^"|"$/g, "")
                    );
                }


                setAiResults(
                    (previous) => ({
                        ...previous,
                        [incidentId]: data,
                    })
                );


            } catch (error) {

                console.error(
                    "AI analysis error:",
                    error
                );

                alert(
                    "AI analysis failed. Check the backend and AI service."
                );

            } finally {

                setAnalyzingId(null);
            }
        };


    // =====================================================
    // APPROVE / REJECT RESPONSE PLAN
    // =====================================================

    const updatePlanStatus =
        async (
            incidentId: number,
            action: "approve" | "reject"
        ) => {

            try {

                setActionId(incidentId);


                const response =
                    await authFetch(
                        `http://localhost:8080/api/response-plans/incident/${incidentId}/${action}`,
                        {
                            method: "POST",
                        }
                    );


                if (!response.ok) {

                    throw new Error(
                        `Failed to ${action} plan: ${response.status}`
                    );
                }


                /*
                 * Backend may return the complete ResponsePlan.
                 */

                const text =
                    await response.text();

                let result: any = null;

                if (text) {

                    try {

                        result = JSON.parse(text);

                    } catch {

                        result = null;
                    }
                }


                const newStatus =
                    result?.status ||
                    (action === "approve"
                        ? "APPROVED"
                        : "REJECTED");


                // Update UI immediately
                setAiResults(
                    (previous) => {

                        const current =
                            previous[incidentId];

                        return {
                            ...previous,

                            [incidentId]: {
                                ...current,

                                status: newStatus,

                                response_plan: {
                                    ...(current?.response_plan || {}),
                                    status: newStatus,
                                },
                            },
                        };
                    }
                );


                alert(
                    action === "approve"
                        ? "✅ Response plan approved!"
                        : "❌ Response plan rejected!"
                );


            } catch (error) {

                console.error(
                    `${action} error:`,
                    error
                );

                alert(
                    `Failed to ${action} response plan. Check the backend.`
                );

            } finally {

                setActionId(null);
            }
        };
// =====================================================
// DISPATCH RESOURCE
// =====================================================

    const dispatchResource =
        async (incidentId: number) => {

            try {

                setDispatchingId(incidentId);

                const response =
                    await authFetch(
                        `http://localhost:8080/api/dispatch/${incidentId}`,
                        {
                            method: "POST",
                        }
                    );

                if (!response.ok) {

                    const errorText =
                        await response.text();

                    throw new Error(
                        errorText ||
                        `Dispatch failed: ${response.status}`
                    );
                }

                const resource: DispatchedResource =
                    await response.json();

                // Save dispatched resource in UI
                setDispatchedResources(
                    (previous) => ({
                        ...previous,
                        [incidentId]: resource,
                    })
                );

                // Update incident status in UI
                setIncidents(
                    (previous) =>
                        previous.map((incident) =>
                            incident.id === incidentId
                                ? {
                                    ...incident,
                                    status: "DISPATCHED",
                                }
                                : incident
                        )
                );
                // Refresh resource statuses
                await fetchResources();

                alert(
                    `🚑 ${resource.resourceCode} dispatched successfully!`
                );

            } catch (error) {

                console.error(
                    "Dispatch error:",
                    error
                );

                alert(
                    "❌ Dispatch failed. Check the backend."
                );

            } finally {

                setDispatchingId(null);
            }
        };

    // =====================================================
    // GET CURRENT PLAN STATUS
    // =====================================================

    const getPlanStatus =
        (incidentId: number) => {

            const result =
                aiResults[incidentId];

            return (
                result?.response_plan?.status ||
                result?.status ||
                "READY_FOR_APPROVAL"
            );
        };


    // =====================================================
    // PAGE
    // =====================================================

    return (

        <main className="dashboard">

            {/* =================================================
                SIDEBAR
            ================================================= */}

            <aside className="sidebar">

                <div className="logo">

                    🚨

                    <span>
                        Emergency
                        <br />
                        Response
                    </span>

                </div>


                <nav>

                    <a className="active">
                        📊 Dashboard
                    </a>

                    <a>
                        🚨 Incidents
                    </a>

                    <a>
                        🚑 Resources
                    </a>

                    <a>
                        🏥 Hospitals
                    </a>

                    <a>
                        🤖 AI Response Plans
                    </a>

                </nav>


                <div className="system-status">

                    <div className="status-dot"></div>

                    <div>

                        <strong>
                            System Online
                        </strong>

                        <small>
                            All services operational
                        </small>

                    </div>

                </div>

            </aside>


            {/* =================================================
                MAIN CONTENT
            ================================================= */}

            <section className="content">


                {/* HEADER */}

                <header className="header">

                    <div>

                        <p className="eyebrow">
                            EMERGENCY OPERATIONS CENTER
                        </p>

                        <h1>
                            Dashboard
                        </h1>

                        <p className="subtitle">
                            Monitor and manage active emergency incidents.
                        </p>

                    </div>


                    <div className="header-status">

                        <span className="live-dot"></span>

                        LIVE

                    </div>

                </header>


                {/* =================================================
                    STAT CARDS
                ================================================= */}

                <section className="stats">


                    <div className="stat-card">

                        <span className="stat-icon red">
                            🚨
                        </span>

                        <div>

                            <p>
                                Active Incidents
                            </p>

                            <h2>
                                {incidents.length}
                            </h2>

                        </div>

                    </div>


                    <div className="stat-card">

                        <span className="stat-icon orange">
                            ⚠️
                        </span>

                        <div>

                            <p>
                                Critical / High
                            </p>

                            <h2>

                                {
                                    incidents.filter(
                                        (i) =>
                                            i.severity === "CRITICAL" ||
                                            i.severity === "HIGH"
                                    ).length
                                }

                            </h2>

                        </div>

                    </div>


                    <div className="stat-card">

                        <span className="stat-icon blue">
                            👥
                        </span>

                        <div>

                            <p>
                                People Affected
                            </p>

                            <h2>

                                {
                                    incidents.reduce(
                                        (total, incident) =>
                                            total +
                                            incident.peopleAffected,
                                        0
                                    )
                                }

                            </h2>

                        </div>

                    </div>


                    <div className="stat-card">

                        <span className="stat-icon green">
                            🟢
                        </span>

                        <div>

                            <p>
                                System Status
                            </p>

                            <h2 className="online">
                                ONLINE
                            </h2>

                        </div>

                    </div>

                </section>


                {/* =================================================
                    RESOURCES
                ================================================= */}

                <section className="resource-section">

                    <div className="section-header">

                        <div>

                            <p className="eyebrow">
                                RESOURCE MANAGEMENT
                            </p>

                            <h2>
                                Emergency Resources
                            </h2>

                            <p>
                                Monitor emergency response units and their current availability.
                            </p>

                        </div>

                        <button
                            className="refresh-button"
                            onClick={fetchResources}
                        >
                            ↻ Refresh
                        </button>

                    </div>


                    <div className="resource-grid">

                        {resources.map((resource) => (

                            <div
                                className="resource-card"
                                key={resource.id}
                            >

                                <div className="resource-header">

                                    <div>

                                        <div className="resource-icon">
                                            {resource.type === "AMBULANCE"
                                                ? "🚑"
                                                : resource.type === "POLICE_UNIT"
                                                    ? "👮"
                                                    : "🚒"}
                                        </div>

                                        <div className="resource-code">
                                            {resource.resourceCode}
                                        </div>

                                        <div className="resource-type">
                                            {resource.type.replace("_", " ")}
                                        </div>

                                    </div>

                                    <span
                                        className={`resource-status ${resource.status.toLowerCase()}`}
                                    >
                    {resource.status}
                </span>

                                </div>


                                <div className="resource-details">

                                    <div>
                                        <div className="resource-detail-label">
                                            Capacity
                                        </div>

                                        <div className="resource-detail-value">
                                            {resource.capacity}
                                        </div>
                                    </div>


                                    <div>
                                        <div className="resource-detail-label">
                                            Medical Equipment
                                        </div>

                                        <div className="resource-detail-value">
                                            {resource.medicalEquipment
                                                ? "YES"
                                                : "NO"}
                                        </div>
                                    </div>


                                    <div className="resource-location">

                                        📍{" "}
                                        {resource.latitude.toFixed(4)}
                                        {", "}
                                        {resource.longitude.toFixed(4)}

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                </section>


                {/* =================================================
                    INCIDENTS
                ================================================= */}

                <section className="incident-section">


                    <div className="section-header">

                        <div>

                            <h2>
                                Active Incidents
                            </h2>

                            <p>
                                Real-time incidents received from the backend.
                            </p>

                        </div>


                        <button
                            className="refresh-button"
                            onClick={fetchIncidents}
                        >
                            ↻ Refresh
                        </button>

                    </div>


                    {/* LOADING */}

                    {loading ? (

                        <div className="loading">
                            Loading emergency incidents...
                        </div>


                    ) : incidents.length === 0 ? (

                        <div className="empty">
                            No active incidents.
                        </div>


                    ) : (

                        <div className="incident-grid">


                            {incidents.map(
                                (incident) => (

                                    <article
                                        className={`incident-card ${getSeverityClass(
                                            incident.severity
                                        )}`}
                                        key={incident.id}
                                    >


                                        {/* INCIDENT HEADER */}

                                        <div className="incident-top">

                                            <div>

                                                <span className="incident-id">
                                                    INCIDENT #{incident.id}
                                                </span>


                                                <h3>

                                                    {incident.type === "FIRE"
                                                        ? "🔥"
                                                        : incident.type === "ACCIDENT"
                                                            ? "🚗"
                                                            : "🚨"}

                                                    {" "}

                                                    {incident.type}

                                                </h3>

                                            </div>


                                            <span
                                                className={`severity ${getSeverityClass(
                                                    incident.severity
                                                )}`}
                                            >

                                                {incident.severity}

                                            </span>

                                        </div>


                                        {/* DESCRIPTION */}

                                        <p className="description">

                                            {incident.description}

                                        </p>


                                        {/* INCIDENT DETAILS */}

                                        <div className="incident-details">


                                            <div>

                                                <span>
                                                    👥
                                                </span>

                                                <div>

                                                    <small>
                                                        People affected
                                                    </small>

                                                    <strong>
                                                        {incident.peopleAffected}
                                                    </strong>

                                                </div>

                                            </div>


                                            <div>

                                                <span>
                                                    📍
                                                </span>

                                                <div>

                                                    <small>
                                                        Location
                                                    </small>

                                                    <strong>

                                                        {incident.latitude.toFixed(
                                                            4
                                                        )}

                                                        ,{" "}

                                                        {incident.longitude.toFixed(
                                                            4
                                                        )}

                                                    </strong>

                                                </div>

                                            </div>


                                            <div>

                                                <span>
                                                    ●
                                                </span>

                                                <div>

                                                    <small>
                                                        Status
                                                    </small>

                                                    <strong>
                                                        {incident.status}
                                                    </strong>

                                                </div>

                                            </div>


                                        </div>


                                        {/* =================================================
                                            ANALYZE BUTTON
                                        ================================================= */}

                                        <button
                                            className="analyze-button"
                                            onClick={() =>
                                                analyzeIncident(
                                                    incident.id
                                                )
                                            }
                                            disabled={
                                                analyzingId ===
                                                incident.id
                                            }
                                        >

                                            {analyzingId ===
                                            incident.id
                                                ? "🤖 Analyzing..."
                                                : "🤖 Analyze with AI"}

                                        </button>


                                        {/* =================================================
                                            AI RESPONSE PLAN
                                        ================================================= */}

                                        {aiResults[incident.id] && (

                                            <div className="ai-result">


                                                {/* AI HEADER */}

                                                <div className="ai-result-header">

                                                    <h4>
                                                        🤖 AI Response Plan
                                                    </h4>


                                                    <span className="ai-success">

                                                        {getPlanStatus(
                                                            incident.id
                                                        )}

                                                    </span>

                                                </div>


                                                {/* =================================================
                                                    TRIAGE
                                                ================================================= */}

                                                <div className="ai-section">

                                                    <h5>
                                                        🚨 Triage
                                                    </h5>


                                                    <div className="ai-grid">


                                                        <div>

                                                            <small>
                                                                Severity
                                                            </small>

                                                            <strong>

                                                                {
                                                                    aiResults[
                                                                        incident.id
                                                                        ].triage
                                                                        ?.severity
                                                                }

                                                            </strong>

                                                        </div>


                                                        <div>

                                                            <small>
                                                                Priority Score
                                                            </small>

                                                            <strong>

                                                                {
                                                                    aiResults[
                                                                        incident.id
                                                                        ].triage
                                                                        ?.priority_score
                                                                }
                                                                /100

                                                            </strong>

                                                        </div>


                                                        <div>

                                                            <small>
                                                                People at Risk
                                                            </small>

                                                            <strong>

                                                                {
                                                                    aiResults[
                                                                        incident.id
                                                                        ].triage
                                                                        ?.people_at_risk
                                                                }

                                                            </strong>

                                                        </div>


                                                    </div>


                                                    <p>

                                                        {
                                                            aiResults[
                                                                incident.id
                                                                ].triage
                                                                ?.reasoning
                                                        }

                                                    </p>

                                                </div>


                                                {/* =================================================
                                                    RESOURCE
                                                ================================================= */}

                                                <div className="ai-section">

                                                    <h5>
                                                        🚑 Resource
                                                    </h5>


                                                    <strong>

                                                        {
                                                            aiResults[
                                                                incident.id
                                                                ].resource
                                                                ?.selected_resource
                                                        }

                                                    </strong>


                                                    <p>

                                                        {
                                                            aiResults[
                                                                incident.id
                                                                ].resource
                                                                ?.reasoning
                                                        }

                                                    </p>

                                                </div>


                                                {/* =================================================
                                                    HOSPITAL
                                                ================================================= */}

                                                <div className="ai-section">

                                                    <h5>
                                                        🏥 Hospital
                                                    </h5>


                                                    <strong>

                                                        {
                                                            aiResults[
                                                                incident.id
                                                                ].hospital
                                                                ?.selected_hospital
                                                        }

                                                    </strong>


                                                    <p>

                                                        {
                                                            aiResults[
                                                                incident.id
                                                                ].hospital
                                                                ?.reasoning
                                                        }

                                                    </p>

                                                </div>


                                                {/* =================================================
                                                    CONFLICTS
                                                ================================================= */}

                                                <div className="ai-section">

                                                    <h5>
                                                        ⚠️ Conflicts
                                                    </h5>


                                                    {
                                                        aiResults[
                                                            incident.id
                                                            ].conflicts?.length ===
                                                        0 ? (

                                                            <p className="no-conflicts">
                                                                ✅ No conflicts detected
                                                            </p>

                                                        ) : (

                                                            <ul>

                                                                {
                                                                    aiResults[
                                                                        incident.id
                                                                        ].conflicts?.map(
                                                                        (
                                                                            conflict,
                                                                            index
                                                                        ) => (

                                                                            <li
                                                                                key={
                                                                                    index
                                                                                }
                                                                            >
                                                                                {
                                                                                    conflict
                                                                                }
                                                                            </li>

                                                                        )
                                                                    )
                                                                }

                                                            </ul>

                                                        )
                                                    }

                                                </div>


                                                {/* =================================================
                                                    APPROVAL SECTION
                                                ================================================= */}

                                                <div className="ai-section">

                                                    <h5>
                                                        📋 Response Plan Decision
                                                    </h5>


                                                    {/* READY */}

                                                    {getPlanStatus(
                                                            incident.id
                                                        ) ===
                                                        "READY_FOR_APPROVAL" && (

                                                            <div
                                                                style={{
                                                                    display: "flex",
                                                                    gap: "12px",
                                                                    marginTop: "15px",
                                                                }}
                                                            >

                                                                {/* APPROVE */}

                                                                <button
                                                                    onClick={() =>
                                                                        updatePlanStatus(
                                                                            incident.id,
                                                                            "approve"
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        actionId ===
                                                                        incident.id
                                                                    }
                                                                    style={{
                                                                        flex: 1,
                                                                        padding: "14px",
                                                                        border: "none",
                                                                        borderRadius: "10px",
                                                                        background:
                                                                            "#16a34a",
                                                                        color: "white",
                                                                        fontWeight:
                                                                            "700",
                                                                        cursor:
                                                                            "pointer",
                                                                    }}
                                                                >

                                                                    {actionId ===
                                                                    incident.id
                                                                        ? "Processing..."
                                                                        : "✅ Approve Plan"}

                                                                </button>


                                                                {/* REJECT */}

                                                                <button
                                                                    onClick={() =>
                                                                        updatePlanStatus(
                                                                            incident.id,
                                                                            "reject"
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        actionId ===
                                                                        incident.id
                                                                    }
                                                                    style={{
                                                                        flex: 1,
                                                                        padding: "14px",
                                                                        border: "none",
                                                                        borderRadius: "10px",
                                                                        background:
                                                                            "#dc2626",
                                                                        color: "white",
                                                                        fontWeight:
                                                                            "700",
                                                                        cursor:
                                                                            "pointer",
                                                                    }}
                                                                >

                                                                    {actionId ===
                                                                    incident.id
                                                                        ? "Processing..."
                                                                        : "❌ Reject Plan"}

                                                                </button>

                                                            </div>

                                                        )}


                                                    {/* APPROVED */}

                                                    {getPlanStatus(
                                                        incident.id
                                                    ) === "APPROVED" && (

                                                        <div
                                                            style={{
                                                                marginTop: "15px",
                                                            }}
                                                        >

                                                            {!dispatchedResources[incident.id] ? (

                                                                <>
                                                                    <div
                                                                        style={{
                                                                            padding: "15px",
                                                                            borderRadius: "10px",
                                                                            background:
                                                                                "rgba(22,163,74,0.12)",
                                                                            color: "#22c55e",
                                                                            fontWeight: "700",
                                                                            marginBottom: "15px",
                                                                        }}
                                                                    >
                                                                        ✅ Response plan approved and ready for dispatch.
                                                                    </div>

                                                                    <button
                                                                        onClick={() =>
                                                                            dispatchResource(incident.id)
                                                                        }
                                                                        disabled={
                                                                            dispatchingId === incident.id
                                                                        }
                                                                        style={{
                                                                            width: "100%",
                                                                            padding: "15px",
                                                                            border: "none",
                                                                            borderRadius: "10px",
                                                                            background: "#2563eb",
                                                                            color: "white",
                                                                            fontWeight: "700",
                                                                            fontSize: "16px",
                                                                            cursor: "pointer",
                                                                        }}
                                                                    >

                                                                        {dispatchingId === incident.id
                                                                            ? "🚑 Dispatching..."
                                                                            : "🚑 Dispatch Resource"}

                                                                    </button>
                                                                </>

                                                            ) : (

                                                                <div
                                                                    style={{
                                                                        padding: "18px",
                                                                        borderRadius: "10px",
                                                                        background:
                                                                            "rgba(37,99,235,0.12)",
                                                                        border:
                                                                            "1px solid rgba(37,99,235,0.35)",
                                                                    }}
                                                                >

                                                                    <div
                                                                        style={{
                                                                            color: "#60a5fa",
                                                                            fontWeight: "800",
                                                                            fontSize: "18px",
                                                                            marginBottom: "10px",
                                                                        }}
                                                                    >
                                                                        🚑 Resource Dispatched
                                                                    </div>

                                                                    <div
                                                                        style={{
                                                                            color: "#e5e7eb",
                                                                            lineHeight: "1.7",
                                                                        }}
                                                                    >

                                                                        <strong>
                                                                            {dispatchedResources[incident.id]
                                                                                .resourceCode}
                                                                        </strong>

                                                                        <br />

                                                                        Type:{" "}
                                                                        {dispatchedResources[incident.id]
                                                                            .type}

                                                                        <br />

                                                                        Status:{" "}
                                                                        <strong
                                                                            style={{
                                                                                color: "#22c55e",
                                                                            }}
                                                                        >
                                                                            {
                                                                                dispatchedResources[
                                                                                    incident.id
                                                                                    ].status
                                                                            }
                                                                        </strong>

                                                                    </div>

                                                                </div>

                                                            )}

                                                        </div>

                                                    )}


                                                    {/* REJECTED */}

                                                    {getPlanStatus(
                                                        incident.id
                                                    ) === "REJECTED" && (

                                                        <div
                                                            style={{
                                                                marginTop: "15px",
                                                                padding: "15px",
                                                                borderRadius: "10px",
                                                                background:
                                                                    "rgba(220,38,38,0.12)",
                                                                color:
                                                                    "#ef4444",
                                                                fontWeight:
                                                                    "700",
                                                            }}
                                                        >

                                                            ❌ Response plan rejected.

                                                        </div>

                                                    )}

                                                </div>


                                            </div>

                                        )}

                                    </article>

                                )
                            )}

                        </div>

                    )}

                </section>

            </section>

        </main>
    );
}