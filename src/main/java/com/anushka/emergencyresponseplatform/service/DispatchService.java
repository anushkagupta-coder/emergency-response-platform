package com.anushka.emergencyresponseplatform.service;

import com.anushka.emergencyresponseplatform.model.*;
import com.anushka.emergencyresponseplatform.repository.EmergencyResourceRepository;
import com.anushka.emergencyresponseplatform.repository.IncidentRepository;
import com.anushka.emergencyresponseplatform.repository.ResponsePlanRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
public class DispatchService {

    private final IncidentRepository incidentRepository;
    private final EmergencyResourceRepository resourceRepository;
    private final ResponsePlanRepository responsePlanRepository;

    public DispatchService(
            IncidentRepository incidentRepository,
            EmergencyResourceRepository resourceRepository,
            ResponsePlanRepository responsePlanRepository) {

        this.incidentRepository = incidentRepository;
        this.resourceRepository = resourceRepository;
        this.responsePlanRepository = responsePlanRepository;
    }

    // =========================================================
    // RECOMMEND BEST RESOURCE
    // =========================================================

    public DispatchRecommendation recommendResource(Long incidentId) {

        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Incident not found with id: " + incidentId
                        )
                );

        // Determine the primary resource type for this emergency
        ResourceType primaryType = getPrimaryResourceType(incident.getType());

        // Try primary type first
        List<EmergencyResource> resources =
                resourceRepository.findByTypeAndStatus(
                        primaryType,
                        ResourceStatus.AVAILABLE
                );

        // If no primary type available, fall back to any available resource
        if (resources.isEmpty()) {
            resources = resourceRepository.findByStatus(ResourceStatus.AVAILABLE);
        }

        if (resources.isEmpty()) {
            throw new RuntimeException(
                    "No emergency resources currently available " +
                    "(tried primary type: " + primaryType + ")"
            );
        }

        final List<EmergencyResource> finalResources = resources;
        final Incident finalIncident = incident;

        // Select the nearest appropriate resource using Haversine distance
        return finalResources.stream()
                .map(resource ->
                        calculateRecommendation(finalIncident, resource)
                )
                .max(
                        Comparator.comparing(
                                DispatchRecommendation::getScore
                        )
                )
                .orElseThrow();
    }

    /**
     * Maps emergency incident type to the primary resource type.
     * Based on F4 type→resource mapping table.
     */
    private ResourceType getPrimaryResourceType(IncidentType incidentType) {
        if (incidentType == null) {
            return ResourceType.AMBULANCE;
        }
        return switch (incidentType) {
            case ACCIDENT          -> ResourceType.AMBULANCE;
            case FIRE              -> ResourceType.FIRE_TRUCK;
            case MEDICAL_EMERGENCY -> ResourceType.AMBULANCE;
            case FLOOD             -> ResourceType.AMBULANCE;
            case INFRASTRUCTURE_FAILURE -> ResourceType.POLICE_UNIT;
            case OTHER                  -> ResourceType.POLICE_UNIT;
        };
    }



    // =========================================================
    // ACTUAL DISPATCH
    // =========================================================

    public EmergencyResource dispatchResource(Long incidentId) {

        // -----------------------------------------------------
        // 1. Find incident
        // -----------------------------------------------------

        Incident incident =
                incidentRepository.findById(incidentId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Incident not found with id: "
                                                + incidentId
                                )
                        );


        // -----------------------------------------------------
        // 2. Find response plan
        // -----------------------------------------------------

        ResponsePlan responsePlan =
                responsePlanRepository
                        .findByIncidentId(incidentId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Response plan not found for incident: "
                                                + incidentId
                                )
                        );


        // -----------------------------------------------------
        // 3. Check approval
        // -----------------------------------------------------

        if (responsePlan.getStatus()
                != ResponsePlanStatus.APPROVED) {

            throw new RuntimeException(
                    "Response plan must be APPROVED before dispatch"
            );
        }


        // -----------------------------------------------------
        // 4. Get selected resource
        // -----------------------------------------------------

        String selectedResource =
                responsePlan.getSelectedResource();

        if (selectedResource == null ||
                selectedResource.isBlank()) {

            throw new RuntimeException(
                    "No resource selected in response plan"
            );
        }


        // -----------------------------------------------------
        // 5. Find resource
        // -----------------------------------------------------

        EmergencyResource resource =
                resourceRepository.findAll()
                        .stream()
                        .filter(r ->
                                selectedResource.equals(
                                        r.getResourceCode()
                                )
                        )
                        .findFirst()
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Selected resource not found: "
                                                + selectedResource
                                )
                        );


        // -----------------------------------------------------
        // 6. Check resource availability
        // -----------------------------------------------------

        if (resource.getStatus()
                != ResourceStatus.AVAILABLE) {

            throw new RuntimeException(
                    "Resource "
                            + resource.getResourceCode()
                            + " is not available. Current status: "
                            + resource.getStatus()
            );
        }


        // -----------------------------------------------------
        // 7. Dispatch resource
        // -----------------------------------------------------

        resource.setStatus(
                ResourceStatus.DISPATCHED
        );

        resourceRepository.save(resource);


        // -----------------------------------------------------
        // 8. Update incident status
        // -----------------------------------------------------

        incident.setStatus(
                IncidentStatus.DISPATCHED
        );

        incidentRepository.save(incident);


        System.out.println(
                "🚑 Resource "
                        + resource.getResourceCode()
                        + " dispatched for incident "
                        + incidentId
        );


        return resource;
    }


    // =========================================================
    // RECOMMENDATION CALCULATION
    // =========================================================

    private DispatchRecommendation calculateRecommendation(
            Incident incident,
            EmergencyResource resource) {

        double distance = calculateDistance(
                incident.getLatitude(),
                incident.getLongitude(),
                resource.getLatitude(),
                resource.getLongitude()
        );

        double score = 100;

        // Distance penalty
        score -= distance * 10;

        // Capacity requirement
        if (resource.getCapacity()
                >= incident.getPeopleAffected()) {

            score += 25;

        } else {

            score -= 40;
        }

        // Medical equipment
        if (incident.getSeverity()
                == Severity.CRITICAL) {

            if (resource.isMedicalEquipment()) {

                score += 40;

            } else {

                score -= 30;
            }
        }

        String reason =
                "Selected based on distance, capacity, " +
                        "severity and medical capability.";

        return new DispatchRecommendation(
                resource,
                distance,
                score,
                reason
        );
    }


    // =========================================================
    // DISTANCE
    // =========================================================

    private double calculateDistance(
            double lat1,
            double lon1,
            double lat2,
            double lon2) {

        final int EARTH_RADIUS = 6371;

        double latDistance =
                Math.toRadians(lat2 - lat1);

        double lonDistance =
                Math.toRadians(lon2 - lon1);

        double a =
                Math.sin(latDistance / 2)
                        * Math.sin(latDistance / 2)
                        +
                        Math.cos(
                                Math.toRadians(lat1)
                        )
                                * Math.cos(
                                Math.toRadians(lat2)
                        )
                                * Math.sin(
                                lonDistance / 2
                        )
                                * Math.sin(
                                lonDistance / 2
                        );

        double c =
                2 * Math.atan2(
                        Math.sqrt(a),
                        Math.sqrt(1 - a)
                );

        return EARTH_RADIUS * c;
    }
}