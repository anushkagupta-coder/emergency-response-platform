import requests

from langchain.tools import tool
from app.config import SPRING_BOOT_URL


@tool
def get_emergency_hospitals():
    """
    Retrieve hospitals currently accepting emergency patients.
    """

    url = f"{SPRING_BOOT_URL}/api/hospitals/emergency"

    response = requests.get(
        url,
        timeout=10
    )

    response.raise_for_status()

    return response.json()