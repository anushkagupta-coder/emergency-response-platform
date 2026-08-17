from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel, Field

from app.config import GEMINI_API_KEY, GEMINI_MODEL


# ============================================================
# TRIAGE DECISION MODEL
# ============================================================

class TriageDecision(BaseModel):

    severity: str = Field(
        description="LOW, MEDIUM, HIGH, or CRITICAL"
    )

    priority_score: int = Field(
        description="Priority score from 0 to 100"
    )

    people_at_risk: int = Field(
        description="Estimated number of people currently at risk"
    )

    reasoning: str = Field(
        description="Brief explanation for the triage decision"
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
    TriageDecision
)


# ============================================================
# TRIAGE ANALYSIS
# ============================================================

def triage_incident(incident):

    prompt = f"""
You are an emergency response triage agent.

Analyze the following LIVE emergency incident.

--------------------------------------------------
INCIDENT
--------------------------------------------------

{incident}


--------------------------------------------------
YOUR TASK
--------------------------------------------------

Determine:

1. Severity
2. Priority score from 0 to 100
3. Number of people currently at risk
4. Brief reasoning


--------------------------------------------------
SEVERITY LEVELS
--------------------------------------------------

LOW:
Minor incident with little immediate danger.

MEDIUM:
Incident requiring attention but without
immediate life-threatening danger.

HIGH:
Serious emergency where people may be
seriously injured or significant danger exists.

CRITICAL:
Life-threatening emergency requiring
immediate emergency response.


--------------------------------------------------
PRIORITY SCORE
--------------------------------------------------

Use a score from 0 to 100.

Higher score means greater urgency.

Consider:

- Severity of the incident
- Number of people affected
- Potential danger to life
- Type of emergency
- Information contained in the description


--------------------------------------------------
IMPORTANT RULES
--------------------------------------------------

- Base your decision ONLY on the supplied incident.
- Do not invent facts that are not present.
- Be conservative when estimating severity.
- If information is uncertain, use the available
  evidence rather than making unsupported assumptions.
- The priority score must be between 0 and 100.
- people_at_risk should be a non-negative integer.
- Return ONLY the structured decision.
"""


    # ========================================================
    # CALL GEMINI
    # ========================================================

    result = structured_model.invoke(
        prompt
    )


    # ========================================================
    # RETURN DICTIONARY
    # ========================================================

    return result.model_dump()