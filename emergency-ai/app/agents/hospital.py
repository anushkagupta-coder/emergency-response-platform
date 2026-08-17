from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel, Field

from app.config import GEMINI_API_KEY, GEMINI_MODEL


# ============================================================
# HOSPITAL DECISION MODEL
# ============================================================

class HospitalDecision(BaseModel):

    selected_hospital: str = Field(
        description="Name of the selected hospital"
    )

    reasoning: str = Field(
        description="Reason for selecting this hospital"
    )


# ============================================================
# GEMINI MODEL
# ============================================================

model = ChatGoogleGenerativeAI(
    model=GEMINI_MODEL,
    google_api_key=GEMINI_API_KEY,
    temperature=0
)


structured_model = model.with_structured_output(
    HospitalDecision
)


# ============================================================
# HOSPITAL SELECTION
# ============================================================

def select_hospital(
        incident,
        triage,
        hospitals):

    # --------------------------------------------------------
    # Check whether hospitals are available
    # --------------------------------------------------------

    if not hospitals:

        return {
            "selected_hospital": "",
            "reasoning":
                "No emergency hospitals are currently available."
        }


    # --------------------------------------------------------
    # AI PROMPT
    # --------------------------------------------------------

    prompt = f"""
You are an emergency hospital allocation agent.

Your task is to select the most appropriate
hospital for the given emergency incident.

You have been provided with the CURRENTLY AVAILABLE
emergency hospitals from the emergency backend.

You MUST select a hospital ONLY from the
provided list.

You MUST NOT invent a hospital.

--------------------------------------------------
INCIDENT
--------------------------------------------------

{incident}


--------------------------------------------------
TRIAGE RESULT
--------------------------------------------------

{triage}


--------------------------------------------------
CURRENTLY AVAILABLE EMERGENCY HOSPITALS
--------------------------------------------------

{hospitals}


--------------------------------------------------
SELECTION CRITERIA
--------------------------------------------------

Consider the following factors:

- Emergency availability
- ICU availability
- Available beds
- Hospital type
- Incident severity
- Number of people affected
- Medical capabilities
- Geographic proximity to the incident


--------------------------------------------------
IMPORTANT RULES
--------------------------------------------------

1. Select ONLY a hospital from the supplied list.

2. NEVER invent a hospital name.

3. NEVER select a hospital that is FULL.

4. NEVER select a hospital that is closed.

5. NEVER select a hospital that is unavailable
   for emergency treatment.

6. For critical incidents, prefer hospitals with
   appropriate emergency and ICU capabilities.

7. Consider the number of people affected.

8. Consider geographical proximity when location
   information is available.

9. If there is no suitable hospital, return:

   selected_hospital = ""

10. Return ONLY the structured decision.


Make the safest and most appropriate decision.
"""


    # --------------------------------------------------------
    # CALL GEMINI
    # --------------------------------------------------------

    result = structured_model.invoke(
        prompt
    )


    # --------------------------------------------------------
    # RETURN RESULT
    # --------------------------------------------------------

    return result.model_dump()