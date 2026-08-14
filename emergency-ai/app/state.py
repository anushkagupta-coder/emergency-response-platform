from typing import TypedDict, List, Dict, Any


class EmergencyState(TypedDict, total=False):

    incident_id: int

    triage_result: Dict[str, Any]

    resource_decision: Dict[str, Any]

    hospital_decision: Dict[str, Any]

    conflicts: List[str]

    requires_replanning: bool

    replan_count: int

    response_plan: Dict[str, Any]

    messages: List[str]