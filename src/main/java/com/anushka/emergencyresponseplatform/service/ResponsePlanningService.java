package com.anushka.emergencyresponseplatform.service;

import com.anushka.emergencyresponseplatform.model.*;
import com.anushka.emergencyresponseplatform.repository.EmergencyResourceRepository;
import com.anushka.emergencyresponseplatform.repository.HospitalRepository;
import com.anushka.emergencyresponseplatform.repository.IncidentRepository;
import com.anushka.emergencyresponseplatform.repository.ResponsePlanRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class ResponsePlanningService {

    private static final Logger log =
            LoggerFactory.getLogger(ResponsePlanningService.class);

    private final IncidentRepository incidentRepository;
    private final HospitalRepository hospitalRepository;
    private final EmergencyResourceRepository resourceRepository;
    private final DispatchService dispatchService;
    private final ResponsePlanRepository responsePlanRepository;

    public ResponsePlanningService(
            IncidentRepository incidentRepository,
            HospitalRepository hospitalRepository,
            EmergencyResourceRepository resourceRepository,
            DispatchService dispatchService,
            ResponsePlanRepository responsePlanRepository) {

        this.incidentRepository = incidentRepository;
        this.hospitalRepository = hospitalRepository;
        this.resourceRepository = resourceRepository;
        this.dispatchService = dispatchService;
        this.responsePlanRepository = responsePlanRepository;
    }


    // =====================================================
    // CREATE RESPONSE PLAN
    // =====================================================

    public ResponsePlan createPlan(Long incidentId) {

        Incident incident =
                incidentRepository.findById(incidentId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Incident not found"
                                )
                        );


        // -------------------------------------------------
        // 1. Select best ambulance
        // -------------------------------------------------

        DispatchRecommendation ambulanceRecommendation =
                dispatchService.recommendResource(incidentId);

        EmergencyResource ambulance =
                ambulanceRecommendation.getResource();


        // -------------------------------------------------
        // 2. Select suitable hospital
        // -------------------------------------------------

        Hospital hospital =
                findBestHospital(incident);


        // -------------------------------------------------
        // 3. Find additional resource
        // -------------------------------------------------

        EmergencyResource additionalResource =
                findAdditionalResource(incident);


        // -------------------------------------------------
        // 4. Build reasoning
        // -------------------------------------------------

        List<String> reasoning =
                new ArrayList<>();

        reasoning.add(
                "Incident severity is "
                        + incident.getSeverity()
        );

        reasoning.add(
                incident.getPeopleAffected()
                        + " people are affected"
        );

        if (ambulance != null) {

            reasoning.add(
                    ambulance.getResourceCode()
                            + " selected based on proximity, "
                            + "capacity and medical capability"
            );
        }

        reasoning.add(
                hospital.getName()
                        + " selected based on emergency "
                        + "availability and hospital capacity"
        );

        if (additionalResource != null) {

            reasoning.add(
                    additionalResource.getResourceCode()
                            + " assigned as additional "
                            + "emergency support"
            );
        }


        // -------------------------------------------------
        // 5. Create ResponsePlan
        // -------------------------------------------------

        ResponsePlan responsePlan =
                new ResponsePlan();

        responsePlan.setIncident(
                incident
        );

        responsePlan.setSeverity(
                incident.getSeverity().name()
        );

        if (ambulance != null) {

            responsePlan.setSelectedResource(
                    ambulance.getResourceCode()
            );
        }

        responsePlan.setSelectedHospital(
                hospital.getName()
        );

        responsePlan.setConflicts(
                "[]"
        );

        responsePlan.setStatus(
                ResponsePlanStatus.READY_FOR_APPROVAL
        );

        responsePlan.setReasoning(
                String.join(
                        " | ",
                        reasoning
                )
        );

        responsePlan.setFullPlan(
                buildFullPlan(
                        incident,
                        ambulance,
                        hospital,
                        additionalResource,
                        reasoning
                )
        );

        responsePlan.setCreatedAt(
                LocalDateTime.now()
        );

        responsePlan.setUpdatedAt(
                LocalDateTime.now()
        );

        return responsePlan;
    }


    // =====================================================
    // BUILD PLAN DESCRIPTION
    // =====================================================

    private String buildFullPlan(
            Incident incident,
            EmergencyResource ambulance,
            Hospital hospital,
            EmergencyResource additionalResource,
            List<String> reasoning) {

        String ambulanceCode =
                ambulance != null
                        ? ambulance.getResourceCode()
                        : "NONE";

        String additionalResourceCode =
                additionalResource != null
                        ? additionalResource.getResourceCode()
                        : "NONE";

        return
                "Incident ID: "
                        + incident.getId()
                        + "\n"
                        + "Incident Type: "
                        + incident.getType()
                        + "\n"
                        + "Severity: "
                        + incident.getSeverity()
                        + "\n"
                        + "People Affected: "
                        + incident.getPeopleAffected()
                        + "\n"
                        + "Ambulance: "
                        + ambulanceCode
                        + "\n"
                        + "Hospital: "
                        + hospital.getName()
                        + "\n"
                        + "Additional Resource: "
                        + additionalResourceCode
                        + "\n"
                        + "Reasoning: "
                        + String.join(
                        " | ",
                        reasoning
                );
    }


    // =====================================================
    // FIND BEST HOSPITAL
    // =====================================================

    private Hospital findBestHospital(
            Incident incident) {

        List<Hospital> hospitals =
                hospitalRepository
                        .findByEmergencyAvailableTrue();

        if (hospitals.isEmpty()) {

            throw new RuntimeException(
                    "No emergency hospitals available"
            );
        }

        return hospitals.stream()

                .filter(hospital ->
                        hospital.getStatus()
                                != HospitalStatus.FULL
                )

                .filter(hospital -> {

                    if (incident.getSeverity()
                            == Severity.CRITICAL) {

                        return hospital
                                .getAvailableIcuBeds() > 0;
                    }

                    return hospital
                            .getAvailableBeds()
                            >= incident.getPeopleAffected();
                })

                .max(
                        Comparator.comparingDouble(
                                hospital ->
                                        hospitalScore(
                                                incident,
                                                hospital
                                        )
                        )
                )

                .orElseThrow(() ->
                        new RuntimeException(
                                "No suitable hospital available"
                        )
                );
    }


    // =====================================================
    // HOSPITAL SCORING
    // =====================================================

    private double hospitalScore(
            Incident incident,
            Hospital hospital) {

        double distance =
                calculateDistance(
                        incident.getLatitude(),
                        incident.getLongitude(),
                        hospital.getLatitude(),
                        hospital.getLongitude()
                );

        double score = 100;

        // Prefer nearby hospitals
        score -= distance * 8;

        // Prefer trauma centers for critical incidents
        if (incident.getSeverity()
                == Severity.CRITICAL
                &&
                hospital.getType()
                        == HospitalType.TRAUMA_CENTER) {

            score += 40;
        }

        // ICU availability
        if (incident.getSeverity()
                == Severity.CRITICAL) {

            score +=
                    hospital.getAvailableIcuBeds()
                            * 5;
        }

        // General capacity
        score +=
                hospital.getAvailableBeds()
                        * 0.1;

        return score;
    }


    // =====================================================
    // FIND ADDITIONAL RESOURCE
    // =====================================================

    private EmergencyResource findAdditionalResource(
            Incident incident) {

        ResourceType requiredType;

        if (incident.getType()
                == IncidentType.ACCIDENT
                ||
                incident.getType()
                        == IncidentType.FIRE) {

            requiredType =
                    ResourceType.POLICE_UNIT;

        } else {

            return null;
        }

        List<EmergencyResource> resources =
                resourceRepository.findByTypeAndStatus(
                        requiredType,
                        ResourceStatus.AVAILABLE
                );

        if (resources.isEmpty()) {

            return null;
        }

        return resources.stream()

                .min(
                        Comparator.comparingDouble(
                                resource ->
                                        calculateDistance(
                                                incident.getLatitude(),
                                                incident.getLongitude(),
                                                resource.getLatitude(),
                                                resource.getLongitude()
                                        )
                        )
                )

                .orElse(null);
    }


    // =====================================================
    // DISTANCE CALCULATION
    // =====================================================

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
                                *
                                Math.cos(
                                        Math.toRadians(lat2)
                                )
                                *
                                Math.sin(lonDistance / 2)
                                *
                                Math.sin(lonDistance / 2);

        double c =
                2 * Math.atan2(
                        Math.sqrt(a),
                        Math.sqrt(1 - a)
                );

        return EARTH_RADIUS * c;
    }
// =====================================================
// GET PENDING RESPONSE PLANS
// ADMIN DASHBOARD
// =====================================================

    public List<ResponsePlan> getPendingPlans() {

        return responsePlanRepository.findByStatus(
                ResponsePlanStatus.READY_FOR_APPROVAL
        );
    }

    // =====================================================
    // GET ALL RESPONSE PLANS
    // ADMIN DASHBOARD
    // =====================================================

    public List<ResponsePlan> getAllPlans() {
        return responsePlanRepository.findAll();
    }

    // =====================================================
    // GET RESPONSE PLAN
    // =====================================================

    public ResponsePlan getPlanByIncidentId(
            Long incidentId) {

        return responsePlanRepository
                .findByIncidentId(incidentId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Response plan not found for incident: "
                                        + incidentId
                        )
                );
    }


    // =====================================================
    // APPROVE + DISPATCH RESPONSE PLAN
    // =====================================================

    @Transactional
    public ResponsePlan approvePlan(
            Long incidentId) {

        System.out.println(
                "========================================"
        );

        System.out.println(
                "🚨 APPROVING RESPONSE PLAN: "
                        + incidentId
        );

        System.out.println(
                "========================================"
        );


        // -------------------------------------------------
        // 1. Get response plan
        // -------------------------------------------------

        ResponsePlan plan =
                getPlanByIncidentId(
                        incidentId
                );


        // -------------------------------------------------
        // 2. Verify status
        // -------------------------------------------------

        if (plan.getStatus()
                != ResponsePlanStatus.READY_FOR_APPROVAL) {

            throw new RuntimeException(
                    "Only plans in READY_FOR_APPROVAL "
                            + "status can be approved"
            );
        }


        // -------------------------------------------------
        // 3. Verify resource exists
        // -------------------------------------------------

        String selectedResource =
                plan.getSelectedResource();

        if (selectedResource == null
                || selectedResource.isBlank()) {

            throw new RuntimeException(
                    "Cannot approve response plan: "
                            + "no resource selected"
            );
        }


        // -------------------------------------------------
        // 4. APPROVE FIRST
        //
        // DispatchService requires the plan to be
        // APPROVED before it can dispatch the resource.
        // -------------------------------------------------

        plan.setStatus(
                ResponsePlanStatus.APPROVED
        );

        plan.setUpdatedAt(
                LocalDateTime.now()
        );

        responsePlanRepository.save(
                plan
        );


        System.out.println(
                "✅ Response plan approved"
        );


        // -------------------------------------------------
        // 5. ACTUALLY DISPATCH RESOURCE
        // -------------------------------------------------

        EmergencyResource dispatchedResource =
                dispatchService.dispatchResource(
                        incidentId
                );


        System.out.println(
                "🚑 Resource dispatched: "
                        + dispatchedResource.getResourceCode()
        );


        // -------------------------------------------------
        // 6. Mark response plan as DISPATCHED
        // -------------------------------------------------

        plan.setStatus(
                ResponsePlanStatus.DISPATCHED
        );

        plan.setUpdatedAt(
                LocalDateTime.now()
        );


        // -------------------------------------------------
        // 7. Save final state
        // -------------------------------------------------

        ResponsePlan savedPlan =
                responsePlanRepository.save(
                        plan
                );


        System.out.println(
                "========================================"
        );

        System.out.println(
                "✅ RESPONSE PLAN DISPATCHED"
        );

        System.out.println(
                "Incident: "
                        + incidentId
        );

        System.out.println(
                "Resource: "
                        + dispatchedResource.getResourceCode()
        );

        System.out.println(
                "Hospital: "
                        + plan.getSelectedHospital()
        );

        System.out.println(
                "Status: "
                        + savedPlan.getStatus()
        );

        System.out.println(
                "========================================"
        );


        return savedPlan;
    }


    // =====================================================
    // REJECT RESPONSE PLAN
    // =====================================================

    @Transactional
    public ResponsePlan rejectPlan(
            Long incidentId) {

        ResponsePlan plan =
                getPlanByIncidentId(
                        incidentId
                );

        if (plan.getStatus()
                != ResponsePlanStatus.READY_FOR_APPROVAL) {

            throw new RuntimeException(
                    "Only plans in READY_FOR_APPROVAL "
                            + "status can be rejected"
            );
        }

        plan.setStatus(
                ResponsePlanStatus.REJECTED
        );

        plan.setUpdatedAt(
                LocalDateTime.now()
        );

        return responsePlanRepository.save(
                plan
        );
    }


    // =====================================================
    // COMPLETE RESPONSE
    // Marks plan as COMPLETED, incident as COMPLETED,
    // and returns resource to AVAILABLE.
    // =====================================================

    @Transactional
    public ResponsePlan completeResponse(Long incidentId) {

        log.info("[COMPLETE] Completing response for incident: {}", incidentId);

        ResponsePlan plan = getPlanByIncidentId(incidentId);

        if (plan.getStatus() != ResponsePlanStatus.DISPATCHED) {
            throw new RuntimeException(
                    "Only DISPATCHED plans can be marked as completed. " +
                    "Current status: " + plan.getStatus()
            );
        }

        // Mark incident as completed
        Incident incident = plan.getIncident();
        incident.setStatus(IncidentStatus.COMPLETED);
        incidentRepository.save(incident);

        // Return resource to AVAILABLE
        String selectedResourceCode = plan.getSelectedResource();
        if (selectedResourceCode != null && !selectedResourceCode.isBlank()) {
            resourceRepository.findAll().stream()
                    .filter(r -> selectedResourceCode.equals(r.getResourceCode()))
                    .findFirst()
                    .ifPresent(resource -> {
                        resource.setStatus(ResourceStatus.AVAILABLE);
                        resourceRepository.save(resource);
                        log.info("[COMPLETE] Resource {} returned to AVAILABLE",
                                resource.getResourceCode());
                    });
        }

        // Mark plan as completed
        plan.setStatus(ResponsePlanStatus.COMPLETED);
        plan.setUpdatedAt(LocalDateTime.now());

        ResponsePlan saved = responsePlanRepository.save(plan);

        log.info("[COMPLETE] Response completed for incident: {}", incidentId);

        return saved;
    }
}