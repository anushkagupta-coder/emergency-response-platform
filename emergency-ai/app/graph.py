from langgraph.graph import StateGraph, START, END

from app.state import EmergencyState
from app.agents.triage import triage_incident
from app.agents.resource import select_resource
from app.agents.hospital import select_hospital


# ============================================================
# NODE 1 — TRIAGE
# ============================================================

def triage_node(state: EmergencyState):

    incident = state["incident"]

    result = triage_incident(
        incident
    )

    messages = list(
        state.get("messages", [])
    )

    messages.append(
        f"Triage completed: {result['severity']}"
    )

    return {
        "triage_result": result,
        "messages": messages
    }


# ============================================================
# NODE 2 — RESOURCE SELECTION
# ============================================================

def resource_node(state: EmergencyState):

    incident = state["incident"]

    available_resources = state.get(
        "availableResources",
        []
    )

    result = select_resource(
        incident,
        state["triage_result"],
        available_resources
    )

    messages = list(
        state.get("messages", [])
    )

    messages.append(
        f"Resource selected: "
        f"{result.get('selected_resource', '')}"
    )

    return {
        "resource_decision": result,
        "messages": messages
    }


# ============================================================
# NODE 3 — HOSPITAL SELECTION
# ============================================================

def hospital_node(state: EmergencyState):

    incident = state["incident"]

    available_hospitals = state.get(
        "availableHospitals",
        []
    )

    result = select_hospital(
        incident,
        state["triage_result"],
        available_hospitals
    )

    messages = list(
        state.get("messages", [])
    )

    messages.append(
        f"Hospital selected: "
        f"{result.get('selected_hospital', '')}"
    )

    return {
        "hospital_decision": result,
        "messages": messages
    }


# ============================================================
# NODE 4 — CONFLICT DETECTION
# ============================================================

def conflict_check_node(state: EmergencyState):

    conflicts = []

    resource = state.get(
        "resource_decision"
    )

    hospital = state.get(
        "hospital_decision"
    )


    # ========================================================
    # RESOURCE VALIDATION
    # ========================================================

    if not resource:

        conflicts.append(
            "No resource decision was generated."
        )

    elif not resource.get(
        "selected_resource"
    ):

        conflicts.append(
            "No suitable emergency resource was selected."
        )


    # ========================================================
    # HOSPITAL VALIDATION
    # ========================================================

    if not hospital:

        conflicts.append(
            "No hospital decision was generated."
        )

    elif not hospital.get(
        "selected_hospital"
    ):

        conflicts.append(
            "No suitable emergency hospital was selected."
        )


    # ========================================================
    # CURRENT REPLAN COUNT
    # ========================================================

    current_count = state.get(
        "replan_count",
        0
    )


    # ========================================================
    # CHECK WHETHER REPLANNING IS REQUIRED
    # ========================================================

    requires_replanning = (
        len(conflicts) > 0
        and current_count < 2
    )


    messages = list(
        state.get(
            "messages",
            []
        )
    )


    # ========================================================
    # MESSAGES
    # ========================================================

    if conflicts:

        messages.append(
            "⚠️ Conflict detected."
        )

    else:

        messages.append(
            "✅ No conflicts detected."
        )


    # ========================================================
    # MAXIMUM REPLANNING
    # ========================================================

    if conflicts and current_count >= 2:

        messages.append(
            "⚠️ Maximum replanning attempts reached."
        )

        requires_replanning = False


    # Increment counter only when conflict occurs
    new_count = current_count

    if conflicts:
        new_count = current_count + 1


    return {

        "conflicts":
            conflicts,

        "requires_replanning":
            requires_replanning,

        "replan_count":
            new_count,

        "messages":
            messages
    }


# ============================================================
# NODE 5 — FINAL RESPONSE
# ============================================================

def final_response_node(state: EmergencyState):

    response_plan = {

        "incident_id":
            state["incident"]["id"],

        "triage":
            state.get(
                "triage_result"
            ),

        "resource":
            state.get(
                "resource_decision"
            ),

        "hospital":
            state.get(
                "hospital_decision"
            ),

        "conflicts":
            state.get(
                "conflicts",
                []
            ),

        "status":
            "READY_FOR_APPROVAL"
    }


    messages = list(
        state.get(
            "messages",
            []
        )
    )

    messages.append(
        "✅ Response plan generated."
    )


    return {

        "response_plan":
            response_plan,

        "messages":
            messages
    }


# ============================================================
# ROUTING
# ============================================================

def route_after_conflict_check(
        state: EmergencyState):

    if state.get(
        "requires_replanning",
        False
    ):

        return "replan"

    return "finalize"


# ============================================================
# BUILD LANGGRAPH
# ============================================================

builder = StateGraph(
    EmergencyState
)


# ============================================================
# ADD NODES
# ============================================================

builder.add_node(
    "triage",
    triage_node
)

builder.add_node(
    "resource_selection",
    resource_node
)

builder.add_node(
    "hospital_selection",
    hospital_node
)

builder.add_node(
    "conflict_check",
    conflict_check_node
)

builder.add_node(
    "final_response",
    final_response_node
)


# ============================================================
# MAIN FLOW
# ============================================================

builder.add_edge(
    START,
    "triage"
)

builder.add_edge(
    "triage",
    "resource_selection"
)

builder.add_edge(
    "resource_selection",
    "hospital_selection"
)

builder.add_edge(
    "hospital_selection",
    "conflict_check"
)


# ============================================================
# CONDITIONAL ROUTING
# ============================================================

builder.add_conditional_edges(

    "conflict_check",

    route_after_conflict_check,

    {

        "finalize":
            "final_response",

        "replan":
            "resource_selection"
    }
)


# ============================================================
# FINAL RESPONSE → END
# ============================================================

builder.add_edge(
    "final_response",
    END
)


# ============================================================
# COMPILE
# ============================================================

emergency_graph = builder.compile()