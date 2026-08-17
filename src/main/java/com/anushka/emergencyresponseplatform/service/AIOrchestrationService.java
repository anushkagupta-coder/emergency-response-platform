package com.anushka.emergencyresponseplatform.service;

import com.anushka.emergencyresponseplatform.model.EmergencyResource;
import com.anushka.emergencyresponseplatform.model.Hospital;
import com.anushka.emergencyresponseplatform.model.Incident;
import com.anushka.emergencyresponseplatform.model.ResponsePlan;
import com.anushka.emergencyresponseplatform.model.ResponsePlanStatus;
import com.anushka.emergencyresponseplatform.repository.IncidentRepository;
import com.anushka.emergencyresponseplatform.repository.ResponsePlanRepository;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AIOrchestrationService {

    private final RestClient restClient;

    private final IncidentRepository incidentRepository;

    private final ResponsePlanRepository responsePlanRepository;

    private final EmergencyResourceService emergencyResourceService;

    private final HospitalService hospitalService;


    // ============================================================
    // CONSTRUCTOR
    // ============================================================

    public AIOrchestrationService(
            IncidentRepository incidentRepository,
            ResponsePlanRepository responsePlanRepository,
            EmergencyResourceService emergencyResourceService,
            HospitalService hospitalService) {

        this.incidentRepository =
                incidentRepository;

        this.responsePlanRepository =
                responsePlanRepository;

        this.emergencyResourceService =
                emergencyResourceService;

        this.hospitalService =
                hospitalService;

        this.restClient =
                RestClient.builder()
                        .baseUrl("http://localhost:8000")
                        .build();
    }


    // ============================================================
    // ANALYZE INCIDENT
    // ============================================================

    public Map<String, Object> analyzeIncident(
            Long incidentId) {


        // --------------------------------------------------------
        // 1. Get incident from MySQL
        // --------------------------------------------------------

        Incident incident =
                incidentRepository
                        .findById(incidentId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Incident not found with id: "
                                                + incidentId
                                )
                        );


        // --------------------------------------------------------
        // 2. Get currently available resources
        // --------------------------------------------------------

        List<EmergencyResource> resources =
                emergencyResourceService
                        .getAvailableResources();


        // --------------------------------------------------------
        // 3. Get emergency hospitals
        // --------------------------------------------------------

        List<Hospital> hospitals =
                hospitalService
                        .getEmergencyHospitals();


        // --------------------------------------------------------
        // 4. Build AI payload
        // --------------------------------------------------------

        Map<String, Object> payload =
                new HashMap<>();

        payload.put(
                "incident",
                incident
        );

        payload.put(
                "availableResources",
                resources
        );

        payload.put(
                "availableHospitals",
                hospitals
        );


        System.out.println(
                "🤖 Sending incident "
                        + incidentId
                        + " to AI service"
        );


        // --------------------------------------------------------
        // 5. Call Python AI service
        // --------------------------------------------------------

        Map<String, Object> aiResponse =
                restClient.post()
                        .uri("/analyze")
                        .body(payload)
                        .retrieve()
                        .body(
                                new ParameterizedTypeReference<
                                        Map<String, Object>>() {
                                }
                        );


        // --------------------------------------------------------
        // 6. Validate AI response
        // --------------------------------------------------------

        if (aiResponse == null ||
                aiResponse.isEmpty()) {

            throw new RuntimeException(
                    "AI service returned an empty response"
            );
        }


        // --------------------------------------------------------
        // 7. Save response plan
        // --------------------------------------------------------

        saveResponsePlan(
                incident,
                aiResponse
        );


        System.out.println(
                "✅ AI analysis completed for incident: "
                        + incidentId
        );


        return aiResponse;
    }


    // ============================================================
    // SAVE RESPONSE PLAN
    // ============================================================

    private void saveResponsePlan(
            Incident incident,
            Map<String, Object> aiResponse) {

        try {


            // ----------------------------------------------------
            // Extract AI sections
            // ----------------------------------------------------

            Map<String, Object> triage =
                    getMap(
                            aiResponse,
                            "triage"
                    );


            Map<String, Object> resource =
                    getMap(
                            aiResponse,
                            "resource"
                    );


            Map<String, Object> hospital =
                    getMap(
                            aiResponse,
                            "hospital"
                    );


            Object conflicts =
                    aiResponse.get(
                            "conflicts"
                    );


            // ----------------------------------------------------
            // Find existing response plan
            // ----------------------------------------------------

            ResponsePlan responsePlan =
                    responsePlanRepository
                            .findByIncidentId(
                                    incident.getId()
                            )
                            .orElseGet(
                                    ResponsePlan::new
                            );


            // ----------------------------------------------------
            // Link incident
            // ----------------------------------------------------

            responsePlan.setIncident(
                    incident
            );


            // ----------------------------------------------------
            // Triage
            // ----------------------------------------------------

            responsePlan.setSeverity(
                    getString(
                            triage,
                            "severity"
                    )
            );


            responsePlan.setPriorityScore(
                    getInteger(
                            triage,
                            "priority_score"
                    )
            );


            // ----------------------------------------------------
            // Resource
            // ----------------------------------------------------

            responsePlan.setSelectedResource(
                    getString(
                            resource,
                            "selected_resource"
                    )
            );


            // ----------------------------------------------------
            // Hospital
            // ----------------------------------------------------

            responsePlan.setSelectedHospital(
                    getString(
                            hospital,
                            "selected_hospital"
                    )
            );


            // ----------------------------------------------------
            // Conflicts
            // ----------------------------------------------------

            responsePlan.setConflicts(
                    conflicts != null
                            ? conflicts.toString()
                            : "[]"
            );


            // ----------------------------------------------------
            // Status
            // ----------------------------------------------------

            responsePlan.setStatus(
                    ResponsePlanStatus.READY_FOR_APPROVAL
            );


            // ----------------------------------------------------
            // Reasoning
            // ----------------------------------------------------

            responsePlan.setReasoning(
                    getString(
                            triage,
                            "reasoning"
                    )
            );


            // ----------------------------------------------------
            // Store complete AI response
            // ----------------------------------------------------

            responsePlan.setFullPlan(
                    aiResponse.toString()
            );


            // ----------------------------------------------------
            // Timestamps
            // ----------------------------------------------------

            LocalDateTime now =
                    LocalDateTime.now();


            if (responsePlan.getCreatedAt() == null) {

                responsePlan.setCreatedAt(
                        now
                );
            }


            responsePlan.setUpdatedAt(
                    now
            );


            // ----------------------------------------------------
            // Save
            // ----------------------------------------------------

            responsePlanRepository.save(
                    responsePlan
            );


            System.out.println(
                    "✅ AI response plan saved for incident: "
                            + incident.getId()
            );


        } catch (Exception e) {

            throw new RuntimeException(
                    "Failed to save AI response plan",
                    e
            );
        }
    }


    // ============================================================
    // GET MAP
    // ============================================================

    @SuppressWarnings("unchecked")
    private Map<String, Object> getMap(
            Map<String, Object> parent,
            String key) {

        Object value =
                parent.get(key);


        if (value instanceof Map<?, ?>) {

            return (Map<String, Object>) value;
        }


        return Map.of();
    }


    // ============================================================
    // GET STRING
    // ============================================================

    private String getString(
            Map<String, Object> map,
            String key) {

        Object value =
                map.get(key);


        return value != null
                ? value.toString()
                : null;
    }


    // ============================================================
    // GET INTEGER
    // ============================================================

    private Integer getInteger(
            Map<String, Object> map,
            String key) {

        Object value =
                map.get(key);


        if (value instanceof Number number) {

            return number.intValue();
        }


        if (value != null) {

            try {

                return Integer.parseInt(
                        value.toString()
                );

            } catch (NumberFormatException ignored) {

                // Ignore invalid integer
            }
        }


        return null;
    }
}