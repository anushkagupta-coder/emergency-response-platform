from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel, Field

from app.config import GEMINI_API_KEY
from app.tools.incident_tools import get_incident
from app.tools.resource_tools import get_available_resources
from app.config import GEMINI_API_KEY, GEMINI_MODEL
class ResourceDecision(BaseModel):

    selected_resource: str = Field(
        description="Resource code to dispatch"
    )

    resource_type: str

    reasoning: str


model = ChatGoogleGenerativeAI(
    model=GEMINI_MODEL,
    google_api_key=GEMINI_API_KEY,
    temperature=0
)

structured_model = model.with_structured_output(
    ResourceDecision
)


def select_resource(
        incident_id,
        triage):

    incident = get_incident.invoke(
        {"incident_id": incident_id}
    )

    resources = get_available_resources.invoke({})

    prompt = f"""
You are an emergency resource allocation agent.

You have access to the live emergency backend.

Incident:
{incident}

Triage:
{triage}

Currently available resources:
{resources}

Select the most appropriate resource.

Consider:

- incident severity
- distance from incident
- capacity
- medical equipment
- availability
- number of people affected

IMPORTANT:

You may ONLY select a resource from the
currently available resources.

Never invent a resource.

Return the structured decision.
"""

    result = structured_model.invoke(prompt)

    return result.model_dump()