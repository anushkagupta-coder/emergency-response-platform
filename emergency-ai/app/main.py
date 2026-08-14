from fastapi import FastAPI, HTTPException

from app.graph import emergency_graph


app = FastAPI(
    title="Emergency Response AI",
    description="LangGraph AI orchestration service",
    version="1.0.0"
)


@app.get("/health")
def health_check():

    return {
        "status": "UP",
        "service": "Emergency Response AI"
    }


@app.post("/analyze/{incident_id}")
def analyze_incident(incident_id: int):

    try:

        initial_state = {
            "incident_id": incident_id,
            "replan_count": 0,
            "messages": []
        }

        result = emergency_graph.invoke(
            initial_state
        )

        return {
            "incident_id": incident_id,
            "status": "SUCCESS",
            "triage": result.get(
                "triage_result"
            ),
            "resource": result.get(
                "resource_decision"
            ),
            "hospital": result.get(
                "hospital_decision"
            ),
            "conflicts": result.get(
                "conflicts",
                []
            ),
            "response_plan": result.get(
                "response_plan"
            ),
            "workflow": result.get(
                "messages",
                []
            )
        }

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )