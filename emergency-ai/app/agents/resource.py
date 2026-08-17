from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel, Field

from app.config import GEMINI_API_KEY, GEMINI_MODEL


# ============================================================
# STRUCTURED RESOURCE DECISION
# ============================================================

class ResourceDecision(BaseModel):

    selected_resource: str = Field(
        description="Resource code of the selected resource"
    )

    resource_type: str = Field(
        description="Type of the selected resource"
    )

    reasoning: str = Field(
        description="Reason why this resource was selected"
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
    ResourceDecision
)


# ============================================================
# RESOURCE SELECTION
# ============================================================

def select_resource(
        incident,
        triage,
        available_resources):

    print("\n========================================")
    print("🚑 RESOURCE AGENT")
    print("========================================")

    print("Incident:")
    print(incident)

    print("\nTriage:")
    print(triage)

    print("\nResources received from Spring Boot:")
    print(available_resources)


    # ========================================================
    # 1. CHECK WHETHER RESOURCES EXIST
    # ========================================================

    if not available_resources:

        print("❌ No resources received.")

        return {
            "selected_resource": "",
            "resource_type": "",
            "reasoning":
                "No emergency resources are currently available."
        }


    # ========================================================
    # 2. NORMALIZE RESOURCES
    # ========================================================

    valid_resources = []

    for resource in available_resources:

        # ----------------------------------------------------
        # Resource code
        # ----------------------------------------------------

        resource_code = (
            resource.get("resourceCode")
            or resource.get("resource_code")
            or resource.get("code")
        )


        # ----------------------------------------------------
        # Resource type
        # ----------------------------------------------------

        resource_type = (
            resource.get("type")
            or resource.get("resourceType")
            or resource.get("resource_type")
            or ""
        )


        # ----------------------------------------------------
        # Status
        # ----------------------------------------------------

        status = (
            resource.get("status")
            or ""
        )


        # ----------------------------------------------------
        # Normalize status
        # ----------------------------------------------------

        status = str(status).upper().strip()


        # ----------------------------------------------------
        # IMPORTANT:
        #
        # Spring Boot already sends ONLY AVAILABLE resources.
        #
        # Therefore we primarily check resource_code.
        # If status is present, we still validate it.
        # ----------------------------------------------------

        if resource_code:

            # If status is missing, trust Spring Boot's
            # /available filtering.

            if status and status != "AVAILABLE":

                print(
                    f"⚠️ Ignoring {resource_code} "
                    f"because status = {status}"
                )

                continue


            normalized_resource = {

                "resource_code":
                    str(resource_code),

                "type":
                    str(resource_type),

                "status":
                    status or "AVAILABLE",

                "capacity":
                    resource.get("capacity"),

                "medical_equipment":
                    (
                        resource.get("medicalEquipment")
                        or resource.get("medical_equipment")
                    ),

                "latitude":
                    resource.get("latitude"),

                "longitude":
                    resource.get("longitude")
            }


            valid_resources.append(
                normalized_resource
            )


    # ========================================================
    # 3. CHECK NORMALIZED RESOURCES
    # ========================================================

    print("\nNormalized available resources:")
    print(valid_resources)


    if not valid_resources:

        print("❌ No valid resources after normalization.")

        return {
            "selected_resource": "",
            "resource_type": "",
            "reasoning":
                "No valid emergency resources are available."
        }


    # ========================================================
    # 4. IF ONLY ONE RESOURCE EXISTS
    # ========================================================

    # This is an important deterministic safeguard.
    #
    # If Spring Boot says only AMB-001 is available,
    # there is no reason for Gemini to be allowed to
    # return an empty value.

    if len(valid_resources) == 1:

        only_resource = valid_resources[0]

        print(
            f"\n✅ Only one resource available: "
            f"{only_resource['resource_code']}"
        )

        prompt = f"""
You are an emergency resource allocation agent.

There is exactly ONE available emergency resource.

INCIDENT:
{incident}

TRIAGE:
{triage}

AVAILABLE RESOURCE:
{only_resource}

You MUST select this resource.

Return:
- selected_resource = {only_resource['resource_code']}
- resource_type = {only_resource['type']}
- reasoning explaining why it is appropriate.

Do not return an empty resource.
"""

        try:

            result = structured_model.invoke(
                prompt
            )

            decision = result.model_dump()

            selected = (
                decision.get(
                    "selected_resource"
                )
                or ""
            ).strip()


            # ------------------------------------------------
            # Gemini selected the correct resource
            # ------------------------------------------------

            if selected == only_resource["resource_code"]:

                print(
                    f"🤖 Gemini selected: {selected}"
                )

                return {

                    "selected_resource":
                        selected,

                    "resource_type":
                        only_resource["type"],

                    "reasoning":
                        decision.get(
                            "reasoning",
                            "Resource selected based "
                            "on incident requirements."
                        )
                }


        except Exception as e:

            print(
                f"⚠️ Gemini resource selection failed: {e}"
            )


        # ----------------------------------------------------
        # Deterministic fallback
        # ----------------------------------------------------

        print(
            f"✅ Fallback selected: "
            f"{only_resource['resource_code']}"
        )

        return {

            "selected_resource":
                only_resource["resource_code"],

            "resource_type":
                only_resource["type"],

            "reasoning":
                "The system selected the only "
                "currently available emergency resource."
        }


    # ========================================================
    # 5. MULTIPLE AVAILABLE RESOURCES
    # ========================================================

    prompt = f"""
You are an emergency resource allocation agent.

Select the BEST emergency resource for the incident.

INCIDENT:
{incident}

TRIAGE:
{triage}

AVAILABLE RESOURCES:
{valid_resources}

Consider:

1. Incident severity
2. Number of people affected
3. Resource capacity
4. Medical equipment
5. Geographic proximity
6. Resource type

IMPORTANT RULES:

- You may ONLY select a resource from AVAILABLE RESOURCES.
- selected_resource MUST exactly match one of the
  resource_code values.
- NEVER invent a resource.
- NEVER return an empty selected_resource.
- The selected resource must be currently available.

Return the structured decision.
"""


    # ========================================================
    # 6. CALL GEMINI
    # ========================================================

    try:

        result = structured_model.invoke(
            prompt
        )

        decision = result.model_dump()

        print("\nGemini resource decision:")
        print(decision)


    except Exception as e:

        print(
            f"❌ Gemini resource selection failed: {e}"
        )

        # Safe deterministic fallback

        fallback = valid_resources[0]

        return {

            "selected_resource":
                fallback["resource_code"],

            "resource_type":
                fallback["type"],

            "reasoning":
                "Gemini resource selection failed. "
                "The system selected the first "
                "currently available resource."
        }


    # ========================================================
    # 7. VALIDATE GEMINI RESULT
    # ========================================================

    selected_resource = (
        decision.get(
            "selected_resource"
        )
        or ""
    ).strip()


    valid_codes = {

        resource["resource_code"]

        for resource in valid_resources
    }


    # ========================================================
    # 8. INVALID OR EMPTY GEMINI RESPONSE
    # ========================================================

    if selected_resource not in valid_codes:

        print(
            "⚠️ Gemini returned an invalid or empty "
            "resource."
        )

        fallback = valid_resources[0]

        print(
            f"✅ Using fallback resource: "
            f"{fallback['resource_code']}"
        )

        return {

            "selected_resource":
                fallback["resource_code"],

            "resource_type":
                fallback["type"],

            "reasoning":
                "AI did not return a valid available "
                "resource. The system selected "
                f"{fallback['resource_code']} as a "
                "safe fallback."
        }


    # ========================================================
    # 9. VALID GEMINI RESPONSE
    # ========================================================

    selected_resource_data = next(

        resource

        for resource in valid_resources

        if resource["resource_code"]
        == selected_resource
    )


    print(
        f"✅ Final resource selected: "
        f"{selected_resource}"
    )


    return {

        "selected_resource":
            selected_resource,

        "resource_type":
            selected_resource_data["type"],

        "reasoning":
            decision.get(
                "reasoning",
                "Resource selected based on "
                "incident severity, capacity, "
                "equipment and availability."
            )
    }