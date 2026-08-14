from app.tools.incident_tools import get_incident
from app.tools.resource_tools import get_available_resources
from app.tools.hospital_tools import get_emergency_hospitals


print("\n🚨 INCIDENT")
print(get_incident(1))

print("\n🚑 AVAILABLE RESOURCES")
print(get_available_resources())

print("\n🏥 EMERGENCY HOSPITALS")
print(get_emergency_hospitals())