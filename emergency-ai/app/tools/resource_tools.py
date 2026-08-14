import requests

from langchain.tools import tool
from app.config import SPRING_BOOT_URL


@tool
def get_available_resources():
    """
    Retrieve currently available emergency resources
    from the Spring Boot backend.
    """

    url = f"{SPRING_BOOT_URL}/api/resources/available"

    response = requests.get(
        url,
        timeout=10
    )

    response.raise_for_status()

    return response.json()