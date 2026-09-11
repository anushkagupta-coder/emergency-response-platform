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

    const [resources, setResources] =
        useState<EmergencyResource[]>([]);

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

    const [completingId, setCompletingId] =
        useState<number | null>(null);


    // =====================================================
    // RESOURCE MANAGEMENT STATE
    // =====================================================

    const [showAddResource, setShowAddResource] =
        useState(false);

    const [resourceLoading, setResourceLoading] =
        useState(false);

    const [resourceActionId, setResourceActionId] =
        useState<number | null>(null);

    const [newResource, setNewResource] = useState({
        resourceCode: "",
        type: "AMBULANCE",
        capacity: 4,
        medicalEquipment: true,
        latitude: 18.4635,
        longitude: 73.8376,
    });


    // =====================================================
    // FETCH INCIDENTS
    // =====================================================

    const fetchIncidents = async () => {

        try {

            setLoading(true);

            const response = await authFetch(
                `${API_URL}/api/incidents`
            );

            if (!response.ok) {
                throw new Error(
                    `Failed to fetch incidents: ${response.status}`
                );
            }

            const data = await response.json();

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

            const response = await authFetch(
                `${API_URL}/api/resources`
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
    // ADD RESOURCE
    // =====================================================

    const addResource = async () => {

        try {

            if (!newResource.resourceCode.trim()) {
                alert("Please enter a resource code.");
                return;
            }

            setResourceLoading(true);

            const response = await authFetch(
                `${API_URL}/api/resources`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                    },

                    body: JSON.stringify({
                        resourceCode:
                            newResource.resourceCode.trim(),

                        type:
                            newResource.type,

                        capacity:
                            Number(newResource.capacity),

                        medicalEquipment:
                            newResource.medicalEquipment,

                        latitude:
                            Number(newResource.latitude),

                        longitude:
                            Number(newResource.longitude),
                    }),
                }
            );

            if (!response.ok) {

                const errorText =
                    await response.text();

                throw new Error(
                    errorText ||
                    `Failed to add resource: ${response.status}`
                );
            }

            const createdResource =
                await response.json();

            setResources(
                previous => [
                    ...previous,
                    createdResource
                ]
            );

            setNewResource({
                resourceCode: "",
                type: "AMBULANCE",
                capacity: 4,
                medicalEquipment: true,
                latitude: 18.4635,
                longitude: 73.8376,
            });

            setShowAddResource(false);

            alert(
                `SUCCESS ${createdResource.resourceCode} added successfully!`
            );

        } catch (error) {

            console.error(
                "Add resource error:",
                error
            );

            alert(
                "ERROR Failed to add resource."
            );

        } finally {

            setResourceLoading(false);
        }
    };


    // =====================================================
    // CHANGE RESOURCE STATUS
    // =====================================================

    const updateResourceStatus = async (
        resourceId: number,
        currentStatus: string
    ) => {

        try {

            setResourceActionId(resourceId);

            const newStatus =
                currentStatus === "AVAILABLE"
                    ? "DISPATCHED"
                    : "AVAILABLE";

            const response = await authFetch(
                `${API_URL}/api/resources/${resourceId}/status?status=${newStatus}`,
                {
                    method: "PUT",
                }
            );

            if (!response.ok) {

                const errorText =
                    await response.text();

                throw new Error(
                    errorText ||
                    `Failed to update resource: ${response.status}`
                );
            }

            const updatedResource =
                await response.json();

            setResources(
                previous =>
                    previous.map(resource =>
                        resource.id === resourceId
                            ? updatedResource
                            : resource
                    )
            );

            alert(
                `SUCCESS ${updatedResource.resourceCode} is now ${updatedResource.status}`
            );

        } catch (error) {

            console.error(
                "Status update error:",
                error
            );

            alert(
                "ERROR Failed to update resource status."
            );

        } finally {

            setResourceActionId(null);
        }
    };


    // =====================================================
    // DELETE RESOURCE
    // =====================================================

    const deleteResource = async (
        resource: EmergencyResource
    ) => {

        const confirmed =
            window.confirm(
                `Are you sure you want to delete ${resource.resourceCode}?`
            );

        if (!confirmed) {
            return;
        }

        try {

            setResourceActionId(resource.id);

            const response = await authFetch(
                `${API_URL}/api/resources/${resource.id}`,
                {
                    method: "DELETE",
                }
            );

            if (!response.ok) {

                const errorText =
                    await response.text();

                throw new Error(
                    errorText ||
                    `Failed to delete resource: ${response.status}`
                );
            }

            setResources(
                previous =>
                    previous.filter(
                        item =>
                            item.id !== resource.id
                    )
            );

            alert(
                ` ${resource.resourceCode} deleted successfully.`
            );

        } catch (error) {

            console.error(
                "Delete resource error:",
                error
            );

            alert(
                "ERROR Failed to delete resource."
            );

        } finally {

            setResourceActionId(null);
        }
    };


    // =====================================================
    // FETCH SAVED RESPONSE PLANS
    // =====================================================

    const fetchResponsePlans = async (
        incidentList: Incident[],
        resourceList: EmergencyResource[]
    ) => {

        const restoredPlans:
            Record<number, AIResult> = {};

        const restoredDispatches:
            Record<number, DispatchedResource> = {};

        for (const incident of incidentList) {

            try {

                const response =
                    await authFetch(
                        `${API_URL}/api/response-plans/incident/${incident.id}`
                    );

                if (!response.ok) {
                    continue;
                }

                const plan =
                    await response.json();

                let conflicts: string[] = [];

                if (plan.conflicts) {

                    try {

                        conflicts =
                            JSON.parse(
                                plan.conflicts
                            );

                    } catch {

                        conflicts = [];
                    }
                }

                restoredPlans[incident.id] = {

                    incident_id:
                        incident.id,

                    status:
                        plan.status,

                    triage: {

                        severity:
                            plan.severity,

                        priority_score:
                            plan.priorityScore,

                        people_at_risk:
                            incident.peopleAffected,

                        reasoning:
                            plan.reasoning
                    },

                    resource: {

                        selected_resource:
                            plan.selectedResource,

                        reasoning:
                            plan.reasoning
                    },

                    hospital: {

                        selected_hospital:
                            plan.selectedHospital,

                        reasoning:
                            plan.selectedHospital
                                ? `Assigned to ${plan.selectedHospital}`
                                : (incident.type === "INFRASTRUCTURE_FAILURE"
                                    ? "Not required for infrastructure incident"
                                    : "No emergency hospital records exist in database or within range of incident coordinates.")
                    },

                    conflicts,

                    response_plan: {

                        status:
                            plan.status
                    }
                };


                // Restore dispatched resource

                if (
                    plan.selectedResource &&
                    incident.status === "DISPATCHED"
                ) {

                    const resource =
                        resourceList.find(
                            item =>
                                item.resourceCode ===
                                plan.selectedResource
                        );

                    if (resource) {

                        restoredDispatches[
                            incident.id
                        ] = {

                            id:
                                resource.id,

                            resourceCode:
                                resource.resourceCode,

                            type:
                                resource.type,

                            status:
                                resource.status,

                            latitude:
                                resource.latitude,

                            longitude:
                                resource.longitude,

                            capacity:
                                resource.capacity,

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

        setAiResults(
            restoredPlans
        );

        setDispatchedResources(
            restoredDispatches
        );
    };


    // =====================================================
    // LOAD ALL DASHBOARD DATA
    // =====================================================

    useEffect(() => {

        const loadData = async () => {

            const token =
                localStorage.getItem("token");

            const role =
                localStorage.getItem("role");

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

                const incidentsResponse =
                    await authFetch(
                        `${API_URL}/api/incidents`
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
                    throw new Error(
                        "Failed to fetch incidents"
                    );
                }

                const incidentData =
                    await incidentsResponse.json();

                setIncidents(
                    incidentData
                );


                const resourcesResponse =
                    await authFetch(
                        `${API_URL}/api/resources`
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
                    throw new Error(
                        "Failed to fetch resources"
                    );
                }

                const resourceData =
                    await resourcesResponse.json();

                setResources(
                    resourceData
                );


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

                setAnalyzingId(
                    incidentId
                );

                const response =
                    await authFetch(
                        `${API_URL}/api/ai/analyze/${incidentId}`,
                        {
                            method: "POST",
                        }
                    );

                if (!response.ok) {

                    // Handle Render cold start gracefully (502/503)
                    if (response.status === 502 || response.status === 503) {
                        alert(
                            "⏳ AI service is warming up (Render cold start). " +
                            "Please wait 20-30 seconds and try again."
                        );
                        return;
                    }

                    throw new Error(
                        `AI analysis failed: ${response.status}`
                    );
                }

                const text =
                    await response.text();

                let data: AIResult;

                try {

                    data =
                        JSON.parse(text);

                } catch {

                    data =
                        JSON.parse(
                            text.replace(
                                /^"|"$/g,
                                ""
                            )
                        );
                }

                setAiResults(
                    previous => ({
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

                setActionId(
                    incidentId
                );

                const response =
                    await authFetch(
                        `${API_URL}/api/response-plans/incident/${incidentId}/${action}`,
                        {
                            method: "POST",
                        }
                    );

                if (!response.ok) {

                    throw new Error(
                        `Failed to ${action} plan: ${response.status}`
                    );
                }

                const text =
                    await response.text();

                let result: any = null;

                if (text) {

                    try {

                        result =
                            JSON.parse(text);

                    } catch {

                        result = null;
                    }
                }

                const newStatus =
                    result?.status ||
                    (
                        action === "approve"
                            ? "APPROVED"
                            : "REJECTED"
                    );


                setAiResults(
                    previous => {

                        const current =
                            previous[
                            incidentId
                            ];

                        return {

                            ...previous,

                            [incidentId]: {

                                ...current,

                                status:
                                    newStatus,

                                response_plan: {

                                    ...(current?.response_plan || {}),

                                    status:
                                        newStatus,
                                },
                            },
                        };
                    }
                );

                alert(
                    action === "approve"
                        ? "SUCCESS Response plan approved!"
                        : "ERROR Response plan rejected!"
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
    // DISPATCH RESOURCE FOR INCIDENT
    // =====================================================

    const dispatchResource =
        async (incidentId: number) => {

            try {

                setDispatchingId(
                    incidentId
                );

                const response =
                    await authFetch(
                        `${API_URL}/api/dispatch/${incidentId}`,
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

                const resource:
                    DispatchedResource =
                    await response.json();


                setDispatchedResources(
                    previous => ({
                        ...previous,
                        [incidentId]:
                            resource,
                    })
                );


                setIncidents(
                    previous =>
                        previous.map(
                            incident =>
                                incident.id ===
                                    incidentId
                                    ? {
                                        ...incident,
                                        status:
                                            "DISPATCHED",
                                    }
                                    : incident
                        )
                );


                await fetchResources();


                alert(
                    `RES ${resource.resourceCode} dispatched successfully!`
                );

            } catch (error) {

                console.error(
                    "Dispatch error:",
                    error
                );

                alert(
                    "ERROR Dispatch failed. Check the backend."
                );

            } finally {

                setDispatchingId(null);
            }
        };


    // =====================================================
    // COMPLETE RESPONSE
    // =====================================================

    const completeResponse =
        async (incidentId: number) => {

            if (!window.confirm(
                "Mark this response as COMPLETED? " +
                "This will return the resource to AVAILABLE."
            )) return;

            try {

                setCompletingId(incidentId);

                const response = await authFetch(
                    `${API_URL}/api/response-plans/incident/${incidentId}/complete`,
                    { method: "POST" }
                );

                if (!response.ok) {
                    const errorText = await response.text();
                    throw new Error(errorText || `Complete failed: ${response.status}`);
                }

                // Update incident status locally
                setIncidents(previous =>
                    previous.map(incident =>
                        incident.id === incidentId
                            ? { ...incident, status: "COMPLETED" }
                            : incident
                    )
                );

                // Update AI result plan status locally
                setAiResults(previous => {
                    const current = previous[incidentId];
                    return {
                        ...previous,
                        [incidentId]: {
                            ...current,
                            response_plan: { status: "COMPLETED" }
                        }
                    };
                });

                // Refresh resources (resource returns to AVAILABLE)
                await fetchResources();

                alert(`✅ Response completed. Resource returned to AVAILABLE.`);

            } catch (error) {

                console.error("Complete response error:", error);
                alert("❌ Failed to complete response. Check the backend.");

            } finally {

                setCompletingId(null);
            }
        };


    // =====================================================
    // LOGOUT
    // =====================================================

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("name");
        localStorage.removeItem("email");
        router.push("/login");
    };


    const getPlanStatus =
        (incidentId: number) => {

            const result =
                aiResults[
                incidentId
                ];

            return (
                result?.response_plan?.status ||
                result?.status ||
                "READY_FOR_APPROVAL"
            );
        };


    // =====================================================
    // RESOURCE COUNTS
    // =====================================================

    const availableCount =
        resources.filter(
            resource =>
                resource.status ===
                "AVAILABLE"
        ).length;

    const dispatchedCount =
        resources.filter(
            resource =>
                resource.status ===
                "DISPATCHED"
        ).length;

    const ambulanceCount =
        resources.filter(
            resource =>
                resource.type ===
                "AMBULANCE"
        ).length;

    const policeCount =
        resources.filter(
            resource =>
                resource.type ===
                "POLICE_UNIT"
        ).length;

    const fireBrigadeCount =
        resources.filter(
            resource =>
                resource.type ===
                "FIRE_TRUCK"
        ).length;

    // =====================================================
    // PAGE
    // =====================================================

    return (

        <main className="dashboard">

            <style jsx global>{`
                html {
                    scroll-behavior: smooth;
                    scroll-padding-top: 24px;
                }

                .sidebar nav a {
                    display: flex;
                    align-items: center;
                    text-decoration: none;
                    cursor: pointer;
                }
            `}</style>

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

                    <a
                        href="#dashboard"
                        className="active"
                    >
                        ▣ Dashboard
                    </a>

                    <a
                        href="#incidents"
                    >
                        🚨 Incidents
                    </a>

                    <a
                        href="#resources"
                    >
                        🚑 Resources
                    </a>

                    <a
                        href="#resources"
                    >
                        🏥 Hospitals
                    </a>

                    <a
                        href="#ai-response-plans"
                    >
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

                {/* LOGOUT */}

                <button
                    onClick={handleLogout}
                    style={{
                        margin: "16px",
                        padding: "12px 16px",
                        borderRadius: "10px",
                        border: "1px solid rgba(239,68,68,0.4)",
                        background: "rgba(239,68,68,0.08)",
                        color: "#f87171",
                        cursor: "pointer",
                        fontWeight: "700",
                        fontSize: "13px",
                        width: "calc(100% - 32px)",
                        textAlign: "left",
                    }}
                >
                    🚪 Sign Out
                </button>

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

                <section id="dashboard" className="stats">


                    <div className="stat-card">

                        <span className="stat-icon red">
                            ALERT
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
                            !
                        </span>

                        <div>

                            <p>
                                Critical / High
                            </p>

                            <h2>

                                {
                                    incidents.filter(
                                        i =>
                                            i.severity ===
                                            "CRITICAL" ||
                                            i.severity ===
                                            "HIGH"
                                    ).length
                                }

                            </h2>

                        </div>

                    </div>


                    <div className="stat-card">

                        <span className="stat-icon blue">
                            P
                        </span>

                        <div>

                            <p>
                                People Affected
                            </p>

                            <h2>

                                {
                                    incidents.reduce(
                                        (
                                            total,
                                            incident
                                        ) =>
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
                            OK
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
                    RESOURCE MANAGEMENT
                ================================================= */}

                <section id="resources" className="resource-section">


                    <div className="section-header">

                        <div>

                            <p className="eyebrow">
                                RESOURCE MANAGEMENT
                            </p>

                            <h2>
                                Emergency Resources
                            </h2>

                            <p>
                                Add, dispatch and manage emergency response units.
                            </p>

                        </div>


                        <div
                            style={{
                                display: "flex",
                                gap: "10px",
                                alignItems: "center",
                                flexWrap: "wrap"
                            }}
                        >

                            <button
                                className="refresh-button"
                                onClick={fetchResources}
                            >
                                Refresh
                            </button>

                            <button
                                onClick={() =>
                                    setShowAddResource(
                                        previous =>
                                            !previous
                                    )
                                }
                                style={{
                                    padding: "11px 18px",
                                    border: "none",
                                    borderRadius: "9px",
                                    background: "#2563eb",
                                    color: "white",
                                    fontWeight: "700",
                                    cursor: "pointer"
                                }}
                            >
                                + Add Resource
                            </button>

                        </div>

                    </div>


                    {/* =================================================
    RESOURCE SUMMARY
================================================= */}

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
                            gap: "12px",
                            marginBottom: "20px"
                        }}
                    >

                        {/* AVAILABLE */}

                        <div
                            style={{
                                padding: "16px",
                                borderRadius: "12px",
                                background: "rgba(34,197,94,0.08)",
                                border: "1px solid rgba(34,197,94,0.2)"
                            }}
                        >
                            <small>AVAILABLE</small>

                            <h2
                                style={{
                                    color: "#22c55e",
                                    margin: "5px 0 0"
                                }}
                            >
                                {availableCount}
                            </h2>
                        </div>


                        {/* DISPATCHED */}

                        <div
                            style={{
                                padding: "16px",
                                borderRadius: "12px",
                                background: "rgba(37,99,235,0.08)",
                                border: "1px solid rgba(37,99,235,0.2)"
                            }}
                        >
                            <small>DISPATCHED</small>

                            <h2
                                style={{
                                    color: "#60a5fa",
                                    margin: "5px 0 0"
                                }}
                            >
                                {dispatchedCount}
                            </h2>
                        </div>


                        {/* AMBULANCES */}

                        <div
                            style={{
                                padding: "16px",
                                borderRadius: "12px",
                                background: "rgba(245,158,11,0.08)",
                                border: "1px solid rgba(245,158,11,0.2)"
                            }}
                        >
                            <small>AMBULANCES</small>

                            <h2
                                style={{
                                    color: "#f59e0b",
                                    margin: "5px 0 0"
                                }}
                            >
                                {ambulanceCount}
                            </h2>
                        </div>


                        {/* POLICE */}

                        <div
                            style={{
                                padding: "16px",
                                borderRadius: "12px",
                                background: "rgba(168,85,247,0.08)",
                                border: "1px solid rgba(168,85,247,0.2)"
                            }}
                        >
                            <small>POLICE UNITS</small>

                            <h2
                                style={{
                                    color: "#a855f7",
                                    margin: "5px 0 0"
                                }}
                            >
                                {policeCount}
                            </h2>
                        </div>


                        {/* FIRE BRIGADES */}

                        <div
                            style={{
                                padding: "16px",
                                borderRadius: "12px",
                                background: "rgba(239,68,68,0.08)",
                                border: "1px solid rgba(239,68,68,0.2)"
                            }}
                        >
                            <small>FIRE BRIGADES</small>

                            <h2
                                style={{
                                    color: "#ef4444",
                                    margin: "5px 0 0"
                                }}
                            >
                                {fireBrigadeCount}
                            </h2>
                        </div>

                    </div>


                    {/* =================================================
                        ADD RESOURCE FORM
                    ================================================= */}

                    {showAddResource && (

                        <div
                            style={{
                                marginBottom: "25px",
                                padding: "22px",
                                borderRadius: "14px",
                                background:
                                    "#111827",
                                border:
                                    "1px solid #263247"
                            }}
                        >

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent:
                                        "space-between",
                                    alignItems:
                                        "center",
                                    marginBottom:
                                        "20px"
                                }}
                            >

                                <div>

                                    <h3
                                        style={{
                                            margin: 0
                                        }}
                                    >
                                        + Add Emergency Resource
                                    </h3>

                                    <p
                                        style={{
                                            color:
                                                "#94a3b8",
                                            margin:
                                                "6px 0 0"
                                        }}
                                    >
                                        Add a new ambulance or police unit.
                                    </p>

                                </div>


                                <button
                                    onClick={() =>
                                        setShowAddResource(
                                            false
                                        )
                                    }
                                    style={{
                                        border: "none",
                                        background:
                                            "transparent",
                                        color:
                                            "#94a3b8",
                                        fontSize:
                                            "20px",
                                        cursor:
                                            "pointer"
                                    }}
                                >
                                    X
                                </button>

                            </div>


                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns:
                                        "repeat(2, minmax(0, 1fr))",
                                    gap: "15px"
                                }}
                            >


                                {/* TYPE */}

                                <div>

                                    <label>
                                        Resource Type
                                    </label>

                                    <select
                                        value={
                                            newResource.type
                                        }
                                        onChange={e =>
                                            setNewResource(
                                                previous => ({
                                                    ...previous,
                                                    type:
                                                        e.target.value,
                                                    medicalEquipment:
                                                        e.target.value ===
                                                        "AMBULANCE"
                                                })
                                            )
                                        }
                                        style={{
                                            width: "100%",
                                            padding: "12px",
                                            marginTop: "7px",
                                            borderRadius: "8px",
                                            border:
                                                "1px solid #334155",
                                            background:
                                                "#0b111c",
                                            color:
                                                "white"
                                        }}
                                    >

                                        <option value="AMBULANCE">
                                            RES Ambulance
                                        </option>

                                        <option value="POLICE_UNIT">
                                            POL Police Unit
                                        </option>

                                        <option value="FIRE_TRUCK">
                                            FIRE Fire Brigade
                                        </option>

                                    </select>

                                </div>


                                {/* CODE */}

                                <div>

                                    <label>
                                        Resource Code
                                    </label>

                                    <input
                                        value={
                                            newResource.resourceCode
                                        }
                                        onChange={e =>
                                            setNewResource(
                                                previous => ({
                                                    ...previous,
                                                    resourceCode:
                                                        e.target.value
                                                })
                                            )
                                        }
                                        placeholder="AMB-003 / POL-002"
                                        style={{
                                            width: "100%",
                                            padding: "12px",
                                            marginTop: "7px",
                                            borderRadius: "8px",
                                            border:
                                                "1px solid #334155",
                                            background:
                                                "#0b111c",
                                            color:
                                                "white"
                                        }}
                                    />

                                </div>


                                {/* CAPACITY */}

                                <div>

                                    <label>
                                        Capacity
                                    </label>

                                    <input
                                        type="number"
                                        min="1"
                                        value={
                                            newResource.capacity
                                        }
                                        onChange={e =>
                                            setNewResource(
                                                previous => ({
                                                    ...previous,
                                                    capacity:
                                                        Number(
                                                            e.target.value
                                                        )
                                                })
                                            )
                                        }
                                        style={{
                                            width: "100%",
                                            padding: "12px",
                                            marginTop: "7px",
                                            borderRadius: "8px",
                                            border:
                                                "1px solid #334155",
                                            background:
                                                "#0b111c",
                                            color:
                                                "white"
                                        }}
                                    />

                                </div>


                                {/* MEDICAL */}

                                <div>

                                    <label>
                                        Medical Equipment
                                    </label>

                                    <div
                                        style={{
                                            marginTop:
                                                "12px"
                                        }}
                                    >

                                        <label
                                            style={{
                                                display:
                                                    "flex",
                                                gap:
                                                    "10px",
                                                alignItems:
                                                    "center",
                                                cursor:
                                                    "pointer"
                                            }}
                                        >

                                            <input
                                                type="checkbox"
                                                checked={
                                                    newResource.medicalEquipment
                                                }
                                                onChange={e =>
                                                    setNewResource(
                                                        previous => ({
                                                            ...previous,
                                                            medicalEquipment:
                                                                e.target.checked
                                                        })
                                                    )
                                                }
                                            />

                                            Equipped for medical emergencies

                                        </label>

                                    </div>

                                </div>


                                {/* LATITUDE */}

                                <div>

                                    <label>
                                        Latitude
                                    </label>

                                    <input
                                        type="number"
                                        step="any"
                                        value={
                                            newResource.latitude
                                        }
                                        onChange={e =>
                                            setNewResource(
                                                previous => ({
                                                    ...previous,
                                                    latitude:
                                                        Number(
                                                            e.target.value
                                                        )
                                                })
                                            )
                                        }
                                        style={{
                                            width: "100%",
                                            padding: "12px",
                                            marginTop: "7px",
                                            borderRadius: "8px",
                                            border:
                                                "1px solid #334155",
                                            background:
                                                "#0b111c",
                                            color:
                                                "white"
                                        }}
                                    />

                                </div>


                                {/* LONGITUDE */}

                                <div>

                                    <label>
                                        Longitude
                                    </label>

                                    <input
                                        type="number"
                                        step="any"
                                        value={
                                            newResource.longitude
                                        }
                                        onChange={e =>
                                            setNewResource(
                                                previous => ({
                                                    ...previous,
                                                    longitude:
                                                        Number(
                                                            e.target.value
                                                        )
                                                })
                                            )
                                        }
                                        style={{
                                            width: "100%",
                                            padding: "12px",
                                            marginTop: "7px",
                                            borderRadius: "8px",
                                            border:
                                                "1px solid #334155",
                                            background:
                                                "#0b111c",
                                            color:
                                                "white"
                                        }}
                                    />

                                </div>

                            </div>


                            <button
                                onClick={
                                    addResource
                                }
                                disabled={
                                    resourceLoading
                                }
                                style={{
                                    width: "100%",
                                    marginTop: "20px",
                                    padding: "14px",
                                    border: "none",
                                    borderRadius: "9px",
                                    background:
                                        "#16a34a",
                                    color:
                                        "white",
                                    fontWeight:
                                        "700",
                                    fontSize:
                                        "15px",
                                    cursor:
                                        "pointer"
                                }}
                            >

                                {resourceLoading
                                    ? "Adding..."
                                    : "+ Add Resource"}

                            </button>

                        </div>
                    )}


                    {/* =================================================
                        RESOURCE CARDS
                    ================================================= */}

                    <div className="resource-grid">

                        {resources.length === 0 ? (

                            <div
                                style={{
                                    padding: "30px",
                                    color: "#94a3b8"
                                }}
                            >
                                No emergency resources found.
                            </div>

                        ) : (

                            resources.map(
                                resource => (

                                    <div
                                        className="resource-card"
                                        key={
                                            resource.id
                                        }
                                    >

                                        <div
                                            className="resource-header"
                                        >

                                            <div>

                                                <div
                                                    className="resource-icon"
                                                >
                                                    {
                                                        resource.type ===
                                                            "AMBULANCE"
                                                            ? "RES"
                                                            : resource.type ===
                                                                "POLICE_UNIT"
                                                                ? "POL"
                                                                : "FIRE"
                                                    }
                                                </div>

                                                <div
                                                    className="resource-code"
                                                >
                                                    {
                                                        resource.resourceCode
                                                    }
                                                </div>

                                                <div
                                                    className="resource-type"
                                                >
                                                    {
                                                        resource.type.replace(
                                                            "_",
                                                            " "
                                                        )
                                                    }
                                                </div>

                                            </div>


                                            <span
                                                className={`resource-status ${resource.status.toLowerCase()}`}
                                            >
                                                {
                                                    resource.status
                                                }
                                            </span>

                                        </div>


                                        <div
                                            className="resource-details"
                                        >

                                            <div>

                                                <div
                                                    className="resource-detail-label"
                                                >
                                                    Capacity
                                                </div>

                                                <div
                                                    className="resource-detail-value"
                                                >
                                                    {
                                                        resource.capacity
                                                    }
                                                </div>

                                            </div>


                                            <div>

                                                <div
                                                    className="resource-detail-label"
                                                >
                                                    Medical Equipment
                                                </div>

                                                <div
                                                    className="resource-detail-value"
                                                >
                                                    {
                                                        resource.medicalEquipment
                                                            ? "YES"
                                                            : "NO"
                                                    }
                                                </div>

                                            </div>


                                            <div
                                                className="resource-location"
                                            >

                                                LOC{" "}

                                                {
                                                    resource.latitude.toFixed(
                                                        4
                                                    )
                                                }

                                                {", "}

                                                {
                                                    resource.longitude.toFixed(
                                                        4
                                                    )
                                                }

                                            </div>

                                        </div>


                                        {/* =================================================
                                            RESOURCE ADMIN ACTIONS
                                        ================================================= */}

                                        <div
                                            style={{
                                                display:
                                                    "flex",
                                                gap:
                                                    "8px",
                                                marginTop:
                                                    "16px"
                                            }}
                                        >

                                            <button
                                                onClick={() =>
                                                    updateResourceStatus(
                                                        resource.id,
                                                        resource.status
                                                    )
                                                }
                                                disabled={
                                                    resourceActionId ===
                                                    resource.id
                                                }
                                                style={{
                                                    flex: 1,
                                                    padding:
                                                        "10px",
                                                    border:
                                                        "none",
                                                    borderRadius:
                                                        "8px",
                                                    background:
                                                        resource.status ===
                                                            "AVAILABLE"
                                                            ? "#2563eb"
                                                            : "#16a34a",
                                                    color:
                                                        "white",
                                                    fontWeight:
                                                        "700",
                                                    cursor:
                                                        "pointer"
                                                }}
                                            >

                                                {resourceActionId ===
                                                    resource.id
                                                    ? "Updating..."
                                                    : resource.status ===
                                                        "AVAILABLE"
                                                        ? "RES Dispatch"
                                                        : "OK Make Available"}

                                            </button>


                                            <button
                                                onClick={() =>
                                                    deleteResource(
                                                        resource
                                                    )
                                                }
                                                disabled={
                                                    resourceActionId ===
                                                    resource.id
                                                }
                                                style={{
                                                    padding:
                                                        "10px 14px",
                                                    border:
                                                        "none",
                                                    borderRadius:
                                                        "8px",
                                                    background:
                                                        "#dc2626",
                                                    color:
                                                        "white",
                                                    fontWeight:
                                                        "700",
                                                    cursor:
                                                        "pointer"
                                                }}
                                            >

                                            </button>

                                        </div>

                                    </div>
                                )
                            )
                        )}

                    </div>

                </section>


                {/* =================================================
                    INCIDENTS
                ================================================= */}

                <section id="incidents" className="incident-section">

                    <div id="ai-response-plans" style={{ position: "relative", top: "-20px" }}></div>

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
                            onClick={
                                fetchIncidents
                            }
                        >
                            Refresh
                        </button>

                    </div>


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
                                incident => (

                                    <article
                                        className={`incident-card ${getSeverityClass(
                                            incident.severity
                                        )}`}
                                        key={
                                            incident.id
                                        }
                                    >

                                        {/* INCIDENT HEADER */}

                                        <div
                                            className="incident-top"
                                        >

                                            <div>

                                                <span
                                                    className="incident-id"
                                                >
                                                    INCIDENT #
                                                    {
                                                        incident.id
                                                    }
                                                </span>

                                                <h3>

                                                    {
                                                        incident.type ===
                                                            "FIRE"
                                                            ? "FIRE"
                                                            : incident.type ===
                                                                "ACCIDENT"
                                                                ? "ACC"
                                                                : "ALERT"
                                                    }

                                                    {" "}

                                                    {
                                                        incident.type
                                                    }

                                                </h3>

                                            </div>


                                            <span
                                                className={`severity ${getSeverityClass(
                                                    incident.severity
                                                )}`}
                                            >
                                                {
                                                    incident.severity
                                                }
                                            </span>

                                        </div>


                                        {/* DESCRIPTION */}

                                        <p
                                            className="description"
                                        >
                                            {
                                                incident.description
                                            }
                                        </p>


                                        {/* INCIDENT DETAILS */}

                                        <div
                                            className="incident-details"
                                        >

                                            <div>

                                                <span>
                                                    P
                                                </span>

                                                <div>

                                                    <small>
                                                        People affected
                                                    </small>

                                                    <strong>
                                                        {
                                                            incident.peopleAffected
                                                        }
                                                    </strong>

                                                </div>

                                            </div>


                                            <div>

                                                <span>
                                                    LOC
                                                </span>

                                                <div>

                                                    <small>
                                                        Location
                                                    </small>

                                                    <strong>

                                                        {
                                                            incident.latitude.toFixed(
                                                                4
                                                            )
                                                        }

                                                        {", "}

                                                        {
                                                            incident.longitude.toFixed(
                                                                4
                                                            )
                                                        }

                                                    </strong>

                                                </div>

                                            </div>


                                            <div>

                                                <span>
                                                    STATUS
                                                </span>

                                                <div>

                                                    <small>
                                                        Status
                                                    </small>

                                                    <strong>
                                                        {
                                                            incident.status
                                                        }
                                                    </strong>

                                                </div>

                                            </div>

                                        </div>


                                        {/* ANALYZE */}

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
                                                ? "AI Analyzing..."
                                                : "AI Analyze with AI"}

                                        </button>


                                        {/* =================================================
                                            AI RESPONSE PLAN
                                        ================================================= */}

                                        {aiResults[
                                            incident.id
                                        ] && (

                                                <div
                                                    className="ai-result"
                                                >


                                                    <div
                                                        className="ai-result-header"
                                                    >

                                                        <h4>
                                                            🤖 AI Response Plan
                                                        </h4>

                                                        <span
                                                            className="ai-success"
                                                        >
                                                            {
                                                                getPlanStatus(
                                                                    incident.id
                                                                )
                                                            }
                                                        </span>

                                                    </div>


                                                    {/* TRIAGE */}

                                                    <div
                                                        className="ai-section"
                                                    >

                                                        <h5>
                                                            ALERT Triage
                                                        </h5>


                                                        <div
                                                            className="ai-grid"
                                                        >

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


                                                    {/* RESOURCE */}

                                                    <div
                                                        className="ai-section"
                                                    >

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


                                                    {/* HOSPITAL */}

                                                    <div
                                                        className="ai-section"
                                                    >

                                                        <h5>
                                                            🏥 Hospital
                                                        </h5>

                                                        <strong>

                                                            {
                                                                aiResults[
                                                                    incident.id
                                                                ].hospital
                                                                    ?.selected_hospital || (
                                                                        <span style={{ color: "#f59e0b" }}>
                                                                            {incident.type === "INFRASTRUCTURE_FAILURE"
                                                                                ? "Not required for infrastructure incident"
                                                                                : "No hospital available in database / range"}
                                                                        </span>
                                                                    )
                                                            }

                                                        </strong>

                                                        <p>

                                                            {
                                                                aiResults[
                                                                    incident.id
                                                                ].hospital
                                                                    ?.reasoning || (
                                                                        incident.type === "INFRASTRUCTURE_FAILURE"
                                                                            ? "Hospital routing is not needed for non-medical infrastructure emergencies."
                                                                            : "No emergency hospital records exist in database or within range of incident coordinates."
                                                                    )
                                                            }

                                                        </p>

                                                    </div>


                                                    {/* CONFLICTS */}

                                                    <div
                                                        className="ai-section"
                                                    >

                                                        <h5>
                                                            ! Conflicts
                                                        </h5>

                                                        {
                                                            aiResults[
                                                                incident.id
                                                            ].conflicts
                                                                ?.length ===
                                                                0 ? (

                                                                <p
                                                                    className="no-conflicts"
                                                                >
                                                                    SUCCESS No conflicts detected
                                                                </p>

                                                            ) : (

                                                                <ul>

                                                                    {
                                                                        aiResults[
                                                                            incident.id
                                                                        ].conflicts
                                                                            ?.map(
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
                                                    APPROVAL
                                                ================================================= */}

                                                    <div
                                                        className="ai-section"
                                                    >

                                                        <h5>
                                                            PLAN Response Plan Decision
                                                        </h5>


                                                        {/* READY */}

                                                        {getPlanStatus(
                                                            incident.id
                                                        ) ===
                                                            "READY_FOR_APPROVAL" && (

                                                                <div
                                                                    style={{
                                                                        display:
                                                                            "flex",
                                                                        gap:
                                                                            "12px",
                                                                        marginTop:
                                                                            "15px"
                                                                    }}
                                                                >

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
                                                                            padding:
                                                                                "14px",
                                                                            border:
                                                                                "none",
                                                                            borderRadius:
                                                                                "10px",
                                                                            background:
                                                                                "#16a34a",
                                                                            color:
                                                                                "white",
                                                                            fontWeight:
                                                                                "700",
                                                                            cursor:
                                                                                "pointer"
                                                                        }}
                                                                    >

                                                                        {
                                                                            actionId ===
                                                                                incident.id
                                                                                ? "Processing..."
                                                                                : "SUCCESS Approve Plan"
                                                                        }

                                                                    </button>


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
                                                                            padding:
                                                                                "14px",
                                                                            border:
                                                                                "none",
                                                                            borderRadius:
                                                                                "10px",
                                                                            background:
                                                                                "#dc2626",
                                                                            color:
                                                                                "white",
                                                                            fontWeight:
                                                                                "700",
                                                                            cursor:
                                                                                "pointer"
                                                                        }}
                                                                    >

                                                                        {
                                                                            actionId ===
                                                                                incident.id
                                                                                ? "Processing..."
                                                                                : "ERROR Reject Plan"
                                                                        }

                                                                    </button>

                                                                </div>
                                                            )}


                                                        {/* APPROVED */}

                                                        {getPlanStatus(
                                                            incident.id
                                                        ) ===
                                                            "APPROVED" && (

                                                                <div
                                                                    style={{
                                                                        marginTop:
                                                                            "15px"
                                                                    }}
                                                                >

                                                                    {!dispatchedResources[
                                                                        incident.id
                                                                    ] ? (

                                                                        <>

                                                                            <div
                                                                                style={{
                                                                                    padding:
                                                                                        "15px",
                                                                                    borderRadius:
                                                                                        "10px",
                                                                                    background:
                                                                                        "rgba(22,163,74,0.12)",
                                                                                    color:
                                                                                        "#22c55e",
                                                                                    fontWeight:
                                                                                        "700",
                                                                                    marginBottom:
                                                                                        "15px"
                                                                                }}
                                                                            >
                                                                                SUCCESS Response plan approved and ready for dispatch.
                                                                            </div>


                                                                            <button
                                                                                onClick={() =>
                                                                                    dispatchResource(
                                                                                        incident.id
                                                                                    )
                                                                                }
                                                                                disabled={
                                                                                    dispatchingId ===
                                                                                    incident.id
                                                                                }
                                                                                style={{
                                                                                    width:
                                                                                        "100%",
                                                                                    padding:
                                                                                        "15px",
                                                                                    border:
                                                                                        "none",
                                                                                    borderRadius:
                                                                                        "10px",
                                                                                    background:
                                                                                        "#2563eb",
                                                                                    color:
                                                                                        "white",
                                                                                    fontWeight:
                                                                                        "700",
                                                                                    fontSize:
                                                                                        "16px",
                                                                                    cursor:
                                                                                        "pointer"
                                                                                }}
                                                                            >

                                                                                {
                                                                                    dispatchingId ===
                                                                                        incident.id
                                                                                        ? "RES Dispatching..."
                                                                                        : "RES Dispatch Resource"
                                                                                }

                                                                            </button>

                                                                        </>

                                                                    ) : (

                                                                        <div
                                                                            style={{
                                                                                padding:
                                                                                    "18px",
                                                                                borderRadius:
                                                                                    "10px",
                                                                                background:
                                                                                    "rgba(37,99,235,0.12)",
                                                                                border:
                                                                                    "1px solid rgba(37,99,235,0.35)"
                                                                            }}
                                                                        >

                                                                            <div
                                                                                style={{
                                                                                    color:
                                                                                        "#60a5fa",
                                                                                    fontWeight:
                                                                                        "800",
                                                                                    fontSize:
                                                                                        "18px",
                                                                                    marginBottom:
                                                                                        "10px"
                                                                                }}
                                                                            >
                                                                                🚑 Resource Dispatched
                                                                            </div>


                                                                            <div
                                                                                style={{
                                                                                    color:
                                                                                        "#e5e7eb",
                                                                                    lineHeight:
                                                                                        "1.7"
                                                                                }}
                                                                            >

                                                                                <strong>

                                                                                    {
                                                                                        dispatchedResources[
                                                                                            incident.id
                                                                                        ]
                                                                                            .resourceCode
                                                                                    }

                                                                                </strong>

                                                                                <br />

                                                                                Type:{" "}

                                                                                {
                                                                                    dispatchedResources[
                                                                                        incident.id
                                                                                    ]
                                                                                        .type
                                                                                }

                                                                                <br />

                                                                                Status:{" "}

                                                                                <strong
                                                                                    style={{
                                                                                        color:
                                                                                            "#22c55e"
                                                                                    }}
                                                                                >

                                                                                    {
                                                                                        dispatchedResources[
                                                                                            incident.id
                                                                                        ]
                                                                                            .status
                                                                                    }

                                                                                </strong>

                                                                            </div>

                                                                        </div>
                                                                    )}

                                                                </div>
                                                            )}


                                                        {/* DISPATCHED — show Complete button */}

                                                        {getPlanStatus(
                                                            incident.id
                                                        ) ===
                                                            "DISPATCHED" && (

                                                                <div
                                                                    style={{
                                                                        marginTop:
                                                                            "15px"
                                                                    }}
                                                                >
                                                                    <button
                                                                        onClick={() =>
                                                                            completeResponse(
                                                                                incident.id
                                                                            )
                                                                        }
                                                                        disabled={
                                                                            completingId ===
                                                                            incident.id
                                                                        }
                                                                        style={{
                                                                            width: "100%",
                                                                            padding: "14px",
                                                                            border: "none",
                                                                            borderRadius: "10px",
                                                                            background: "#6366f1",
                                                                            color: "white",
                                                                            fontWeight: "700",
                                                                            fontSize: "15px",
                                                                            cursor: completingId === incident.id ? "not-allowed" : "pointer",
                                                                            opacity: completingId === incident.id ? 0.7 : 1
                                                                        }}
                                                                    >
                                                                        {
                                                                            completingId === incident.id
                                                                                ? "Completing..."
                                                                                : "✅ Mark Response as Completed"
                                                                        }
                                                                    </button>
                                                                </div>
                                                            )}


                                                        {/* REJECTED */}

                                                        {getPlanStatus(
                                                            incident.id
                                                        ) ===
                                                            "REJECTED" && (

                                                                <div
                                                                    style={{
                                                                        marginTop:
                                                                            "15px",
                                                                        padding:
                                                                            "15px",
                                                                        borderRadius:
                                                                            "10px",
                                                                        background:
                                                                            "rgba(220,38,38,0.12)",
                                                                        color:
                                                                            "#ef4444",
                                                                        fontWeight:
                                                                            "700"
                                                                    }}
                                                                >

                                                                    ERROR Response plan rejected.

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


