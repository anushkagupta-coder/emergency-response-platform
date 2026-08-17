from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any

from app.graph import emergency_graph


# ============================================================
# FASTAPI APPLICATION
# ============================================================

app = FastAPI(
    title="Emergency Response AI",
    description="LangGraph AI orchestration service",
    version="1.0.0"
)


# ============================================================
# AI REQUEST MODEL
# ============================================================

class AIRequest(BaseModel):

    incident: Dict[str, Any]

    availableResources: List[Dict[str, Any]]

    availableHospitals: List[Dict[str, Any]]


# ============================================================
# HEALTH CHECK
# ============================================================

@app.get("/health")
def health_check():

    return {
        "status": "UP",
        "service": "Emergency Response AI"
    }


# ============================================================
# AI ANALYSIS
# ============================================================

@app.post("/analyze")
def analyze_incident(request: AIRequest):

    try:

        # ----------------------------------------------------
        # Create initial LangGraph state
        # ----------------------------------------------------

        initial_state = {

            "incident":
                request.incident,

            "availableResources":
                request.availableResources,

            "availableHospitals":
                request.availableHospitals,

            "messages":
                [],

            "replan_count":
                0
        }


        # ----------------------------------------------------
        # Run LangGraph
        # ----------------------------------------------------

        result = emergency_graph.invoke(
            initial_state
        )


        # ----------------------------------------------------
        # Return AI result
        # ----------------------------------------------------

        return {

            "incident_id":
                request.incident.get("id"),

            "status":
                "SUCCESS",

            "triage":
                result.get("triage_result"),

            "resource":
                result.get("resource_decision"),

            "hospital":
                result.get("hospital_decision"),

            "conflicts":
                result.get(
                    "conflicts",
                    []
                ),

            "response_plan":
                result.get(
                    "response_plan"
                ),

            "workflow":
                result.get(
                    "messages",
                    []
                )
        }


    except Exception as e:

        print(
            "❌ AI analysis failed:",
            str(e)
        )

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )