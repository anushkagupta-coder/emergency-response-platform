package com.anushka.emergencyresponseplatform.service;

import com.anushka.emergencyresponseplatform.model.Incident;
import com.anushka.emergencyresponseplatform.model.ResponsePlan;
import com.anushka.emergencyresponseplatform.model.ResponsePlanStatus;
import com.anushka.emergencyresponseplatform.repository.IncidentRepository;
import com.anushka.emergencyresponseplatform.repository.ResponsePlanRepository;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.LocalDateTime;
import java.util.Map;

@Service
public class AIOrchestrationService {

    private final RestClient restClient;
    private final IncidentRepository incidentRepository;
    private final ResponsePlanRepository responsePlanRepository;

    public AIOrchestrationService(
            IncidentRepository incidentRepository,
            ResponsePlanRepository responsePlanRepository) {

        this.incidentRepository = incidentRepository;
        this.responsePlanRepository = responsePlanRepository;

        this.restClient = RestClient.builder()
                .baseUrl("http://localhost:8000")
                .build();
    }

    public String analyzeIncident(Long incidentId) {

        // -----------------------------------------
        // 1. Verify incident exists
        // -----------------------------------------

        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Incident not found with id: " + incidentId
                        )
                );

        // -----------------------------------------
        // 2. Call Python AI service
        // -----------------------------------------

        Map<String, Object> aiResponse =
                restClient.post()
                        .uri("/analyze/{id}", incidentId)
                        .retrieve()
                        .body(
                                new ParameterizedTypeReference<
                                        Map<String, Object>>() {
                                }
                        );

        if (aiResponse == null || aiResponse.isEmpty()) {

            throw new RuntimeException(
                    "AI service returned an empty response"
            );
        }

        // -----------------------------------------
        // 3. Save response plan
        // -----------------------------------------

        saveResponsePlan(
                incident,
                aiResponse
        );

        // -----------------------------------------
        // 4. Return AI response
        // -----------------------------------------

        return aiResponse.toString();
    }

    private void saveResponsePlan(
            Incident incident,
            Map<String, Object> aiResponse) {

        try {

            // -----------------------------------------
            // Extract sections from AI response
            // -----------------------------------------

            Map<String, Object> triage =
                    getMap(aiResponse, "triage");

            Map<String, Object> resource =
                    getMap(aiResponse, "resource");

            Map<String, Object> hospital =
                    getMap(aiResponse, "hospital");

            Object conflicts =
                    aiResponse.get("conflicts");

            // -----------------------------------------
            // Check if response plan already exists
            // -----------------------------------------

            ResponsePlan responsePlan =
                    responsePlanRepository
                            .findByIncidentId(incident.getId())
                            .orElseGet(ResponsePlan::new);

            // -----------------------------------------
            // Incident
            // -----------------------------------------

            responsePlan.setIncident(incident);

            // -----------------------------------------
            // Triage
            // -----------------------------------------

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

            // -----------------------------------------
            // Resource
            // -----------------------------------------

            responsePlan.setSelectedResource(
                    getString(
                            resource,
                            "selected_resource"
                    )
            );

            // -----------------------------------------
            // Hospital
            // -----------------------------------------

            responsePlan.setSelectedHospital(
                    getString(
                            hospital,
                            "selected_hospital"
                    )
            );

            // -----------------------------------------
            // Conflicts
            // -----------------------------------------

            responsePlan.setConflicts(
                    conflicts != null
                            ? conflicts.toString()
                            : "[]"
            );

            // -----------------------------------------
            // Status
            // -----------------------------------------

            responsePlan.setStatus(
                    ResponsePlanStatus.READY_FOR_APPROVAL
            );

            // -----------------------------------------
            // AI reasoning
            // -----------------------------------------

            responsePlan.setReasoning(
                    getString(
                            triage,
                            "reasoning"
                    )
            );

            // -----------------------------------------
            // Store complete AI response
            // -----------------------------------------

            responsePlan.setFullPlan(
                    aiResponse.toString()
            );

            // -----------------------------------------
            // Timestamps
            // -----------------------------------------

            LocalDateTime now =
                    LocalDateTime.now();

            if (responsePlan.getCreatedAt() == null) {
                responsePlan.setCreatedAt(now);
            }

            responsePlan.setUpdatedAt(now);

            // -----------------------------------------
            // Save to MySQL
            // -----------------------------------------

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

    // =================================================
    // Helper methods
    // =================================================

    @SuppressWarnings("unchecked")
    private Map<String, Object> getMap(
            Map<String, Object> parent,
            String key) {

        Object value = parent.get(key);

        if (value instanceof Map<?, ?>) {

            return (Map<String, Object>) value;
        }

        return Map.of();
    }

    private String getString(
            Map<String, Object> map,
            String key) {

        Object value = map.get(key);

        return value != null
                ? value.toString()
                : null;
    }

    private Integer getInteger(
            Map<String, Object> map,
            String key) {

        Object value = map.get(key);

        if (value instanceof Number number) {
            return number.intValue();
        }

        if (value != null) {
            try {
                return Integer.parseInt(
                        value.toString()
                );
            } catch (NumberFormatException ignored) {
            }
        }

        return null;
    }
}