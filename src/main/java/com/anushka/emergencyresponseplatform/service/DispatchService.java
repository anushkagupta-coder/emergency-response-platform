package com.anushka.emergencyresponseplatform.service;

import com.anushka.emergencyresponseplatform.model.*;
import com.anushka.emergencyresponseplatform.repository.EmergencyResourceRepository;
import com.anushka.emergencyresponseplatform.repository.IncidentRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
public class DispatchService {

    private final IncidentRepository incidentRepository;
    private final EmergencyResourceRepository resourceRepository;

    public DispatchService(
            IncidentRepository incidentRepository,
            EmergencyResourceRepository resourceRepository) {

        this.incidentRepository = incidentRepository;
        this.resourceRepository = resourceRepository;
    }

    public DispatchRecommendation recommendResource(Long incidentId) {

        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() ->
                        new RuntimeException("Incident not found"));

        List<EmergencyResource> resources =
                resourceRepository.findByTypeAndStatus(
                        ResourceType.AMBULANCE,
                        ResourceStatus.AVAILABLE
                );

        if (resources.isEmpty()) {
            throw new RuntimeException(
                    "No ambulances currently available"
            );
        }

        return resources.stream()
                .map(resource -> calculateRecommendation(
                        incident,
                        resource
                ))
                .max(Comparator.comparing(
                        DispatchRecommendation::getScore
                ))
                .orElseThrow();
    }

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
                        Math.cos(Math.toRadians(lat1))
                                * Math.cos(Math.toRadians(lat2))
                                * Math.sin(lonDistance / 2)
                                * Math.sin(lonDistance / 2);

        double c =
                2 * Math.atan2(
                        Math.sqrt(a),
                        Math.sqrt(1 - a)
                );

        return EARTH_RADIUS * c;
    }
}