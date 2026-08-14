import requests

from langchain.tools import tool
from app.config import SPRING_BOOT_URL


@tool
def get_incident(incident_id: int):
    """
    Retrieve a specific emergency incident from
    the Spring Boot backend.
    """

    url = f"{SPRING_BOOT_URL}/api/incidents/{incident_id}"

    response = requests.get(
        url,
        timeout=10
    )

    response.raise_for_status()

    return response.json()