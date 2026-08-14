from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel, Field

from app.config import GEMINI_API_KEY
from app.tools.incident_tools import get_incident
from app.tools.hospital_tools import get_emergency_hospitals
from app.config import GEMINI_API_KEY, GEMINI_MODEL

class HospitalDecision(BaseModel):

    selected_hospital: str = Field(
        description="Hospital name"
    )

    reasoning: str


model = ChatGoogleGenerativeAI(
    model=GEMINI_MODEL,
    google_api_key=GEMINI_API_KEY,
    temperature=0
)

structured_model = model.with_structured_output(
    HospitalDecision
)


def select_hospital(
        incident_id,
        triage):

    incident = get_incident.invoke(
        {"incident_id": incident_id}
    )

    hospitals = get_emergency_hospitals.invoke({})

    prompt = f"""
You are an emergency hospital allocation agent.

Use the LIVE hospital information from the
backend.

Incident:
{incident}

Triage:
{triage}

Currently available emergency hospitals:
{hospitals}

Select the best hospital.

Consider:

- emergency availability
- ICU availability
- available beds
- hospital type
- incident severity
- number of people affected
- geographic proximity

Do NOT select a hospital that is:

- FULL
- closed
- unavailable for emergency treatment

You may ONLY select a hospital from the supplied list.

Never invent a hospital.

Return the structured decision.
"""

    result = structured_model.invoke(prompt)

    return result.model_dump()