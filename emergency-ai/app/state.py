from typing import TypedDict, List, Dict, Any


class EmergencyState(TypedDict, total=False):

    # Complete incident received from Spring Boot
    incident: Dict[str, Any]
    availableResources: List[Dict[str, Any]]
    availableHospitals: List[Dict[str, Any]]
    # AI decisions
    triage_result: Dict[str, Any]

    resource_decision: Dict[str, Any]

    hospital_decision: Dict[str, Any]

    # Conflict handling
    conflicts: List[str]

    requires_replanning: bool

    replan_count: int

    # Final response
    response_plan: Dict[str, Any]

    messages: List[str]