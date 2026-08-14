from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel, Field

from app.config import GEMINI_API_KEY, GEMINI_MODEL
from app.tools.incident_tools import get_incident


class TriageDecision(BaseModel):

    severity: str = Field(
        description="LOW, MEDIUM, HIGH, or CRITICAL"
    )

    priority_score: int = Field(
        description="Priority from 0 to 100"
    )

    people_at_risk: int

    reasoning: str


model = ChatGoogleGenerativeAI(
    model=GEMINI_MODEL,
    google_api_key=GEMINI_API_KEY,
    temperature=0
)

structured_model = model.with_structured_output(
    TriageDecision
)


def triage_incident(incident_id):

    incident = get_incident.invoke(
        {"incident_id": incident_id}
    )

    prompt = f"""
You are an emergency response triage agent.

Analyze the following LIVE incident:

{incident}

Determine:

1. Severity
2. Priority score from 0 to 100
3. Number of people at risk
4. Brief reasoning

Be conservative when estimating severity.

Return only the structured decision.
"""

    result = structured_model.invoke(prompt)

    return result.model_dump()