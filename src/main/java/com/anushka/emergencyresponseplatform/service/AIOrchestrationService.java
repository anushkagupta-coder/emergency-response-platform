package com.anushka.emergencyresponseplatform.service;

import com.anushka.emergencyresponseplatform.model.EmergencyResource;
import com.anushka.emergencyresponseplatform.model.Hospital;
import com.anushka.emergencyresponseplatform.model.Incident;
import com.anushka.emergencyresponseplatform.model.IncidentStatus;
import com.anushka.emergencyresponseplatform.model.ResponsePlan;
import com.anushka.emergencyresponseplatform.model.ResponsePlanStatus;
import com.anushka.emergencyresponseplatform.repository.IncidentRepository;
import com.anushka.emergencyresponseplatform.repository.ResponsePlanRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AIOrchestrationService {

    private static final Logger log =
            LoggerFactory.getLogger(AIOrchestrationService.class);

    private final RestClient restClient;

    private final IncidentRepository incidentRepository;

    private final ResponsePlanRepository responsePlanRepository;

    private final EmergencyResourceService emergencyResourceService;

    private final HospitalService hospitalService;

    private final String aiServiceUrl;


    // ============================================================
    // CONSTRUCTOR
    // ============================================================

    public AIOrchestrationService(
            IncidentRepository incidentRepository,
            ResponsePlanRepository responsePlanRepository,
            EmergencyResourceService emergencyResourceService,
            HospitalService hospitalService,
            @Value("${AI_SERVICE_URL:http://localhost:8000}") String aiServiceUrl) {

        this.incidentRepository = incidentRepository;
        this.responsePlanRepository = responsePlanRepository;
        this.emergencyResourceService = emergencyResourceService;
        this.hospitalService = hospitalService;

        /*
         * Remove a trailing slash if one exists.
         *
         * Example:
         * http://localhost:8000/  ->  http://localhost:8000
         */
        this.aiServiceUrl = aiServiceUrl.replaceAll("/+$", "");

        this.restClient = RestClient.builder()
                .baseUrl(this.aiServiceUrl)
                .build();

        System.out.println(
                "AI Service URL configured as: "
                        + this.aiServiceUrl
        );
    }


    // ============================================================
    // ANALYZE INCIDENT
    // ============================================================

    public Map<String, Object> analyzeIncident(Long incidentId) {

        /*
         * ---------------------------------------------------------
         * 1. LOAD INCIDENT
         * ---------------------------------------------------------
         */

        Incident incident = incidentRepository
                .findById(incidentId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Incident not found with id: "
                                        + incidentId
                        )
                );

        // Mark incident as ANALYZING so the user dashboard shows progress
        incident.setStatus(IncidentStatus.ANALYZING);
        incidentRepository.save(incident);

        log.info("[AI] Starting analysis for incident: {}", incidentId);

        try {
            return doAnalyze(incident, incidentId);
        } catch (Exception e) {
            // Revert status on failure so the admin can retry
            incident.setStatus(IncidentStatus.ACTIVE);
            incidentRepository.save(incident);
            log.error("[AI] Analysis failed for incident: {}. Status reverted to ACTIVE. Error: {}",
                    incidentId, e.getMessage());
            throw e;
        }
    }


    private Map<String, Object> doAnalyze(Incident incident, Long incidentId) {

        List<EmergencyResource> resources =
                emergencyResourceService
                        .getAvailableResources();


        /*
         * ---------------------------------------------------------
         * 3. LOAD AVAILABLE HOSPITALS
         * ---------------------------------------------------------
         */

        List<Hospital> hospitals =
                hospitalService
                        .getEmergencyHospitals();


        /*
         * ---------------------------------------------------------
         * 4. BUILD AI REQUEST PAYLOAD
         * ---------------------------------------------------------
         */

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


        /*
         * ---------------------------------------------------------
         * 5. CALL FASTAPI AI SERVICE
         * ---------------------------------------------------------
         */

        String analyzeUrl =
                this.aiServiceUrl + "/analyze";

        System.out.println(
                "================================================="
        );

        System.out.println(
                "Sending incident "
                        + incidentId
                        + " to AI service"
        );

        System.out.println(
                "AI Service URL: "
                        + analyzeUrl
        );

        System.out.println(
                "Available resources: "
                        + resources.size()
        );

        System.out.println(
                "Available hospitals: "
                        + hospitals.size()
        );

        System.out.println(
                "================================================="
        );


        Map<String, Object> aiResponse;

        try {

            aiResponse =
                    restClient.post()
                            .uri("/analyze")
                            .body(payload)
                            .retrieve()

                            /*
                             * Handle HTTP errors explicitly.
                             */
                            .onStatus(
                                    HttpStatusCode::isError,
                                    (request, response) -> {

                                        String errorBody;

                                        try {

                                            errorBody =
                                                    new String(
                                                            response
                                                                    .getBody()
                                                                    .readAllBytes()
                                                    );

                                        } catch (Exception e) {

                                            errorBody =
                                                    "Unable to read AI service error body";
                                        }

                                        throw new RuntimeException(
                                                "AI service returned HTTP "
                                                        + response
                                                        .getStatusCode()
                                                        + " from "
                                                        + analyzeUrl
                                                        + ". Response: "
                                                        + errorBody
                                        );
                                    }
                            )

                            .body(
                                    new ParameterizedTypeReference<
                                            Map<String, Object>>() {
                                    }
                            );


            // =====================================================
            // DEBUG: PRINT ACTUAL AI RESPONSE
            // =====================================================

            System.out.println(
                    "================================================="
            );

            System.out.println(
                    "AI RESPONSE RECEIVED:"
            );

            System.out.println(
                    aiResponse
            );

            System.out.println(
                    "================================================="
            );


            // =====================================================
            // DEBUG: PRINT RESOURCE SECTION
            // =====================================================



        } catch (RestClientException e) {

            System.err.println(
                    "================================================="
            );

            System.err.println(
                    "AI SERVICE REQUEST FAILED"
            );

            System.err.println(
                    "URL: "
                            + analyzeUrl
            );

            System.err.println(
                    "Error: "
                            + e.getMessage()
            );

            System.err.println(
                    "================================================="
            );

            throw new RuntimeException(
                    "Failed to communicate with AI service at "
                            + analyzeUrl
                            + ". Check that FastAPI is running and "
                            + "the AI_SERVICE_URL is correct.",
                    e
            );

        } catch (RuntimeException e) {

            System.err.println(
                    "================================================="
            );

            System.err.println(
                    "AI SERVICE RETURNED AN ERROR"
            );

            System.err.println(
                    "URL: "
                            + analyzeUrl
            );

            System.err.println(
                    "Error: "
                            + e.getMessage()
            );

            System.err.println(
                    "================================================="
            );

            throw e;
        }


        /*
         * ---------------------------------------------------------
         * 6. VALIDATE AI RESPONSE
         * ---------------------------------------------------------
         */

        if (aiResponse == null || aiResponse.isEmpty()) {

            throw new RuntimeException(
                    "AI service returned an empty response from "
                            + analyzeUrl
            );
        }


        System.out.println(
                "AI service returned a successful response "
                        + "for incident: "
                        + incidentId
        );


        /*
         * ---------------------------------------------------------
         * 7. SAVE RESPONSE PLAN
         * ---------------------------------------------------------
         */

        saveResponsePlan(
                incident,
                aiResponse
        );


        System.out.println(
                "AI analysis completed for incident: "
                        + incidentId
        );


        return aiResponse;
    }


    /*
     * ============================================================
     * SAVE AI RESPONSE PLAN
     * ============================================================
     */

    private void saveResponsePlan(
            Incident incident,
            Map<String, Object> aiResponse) {

        try {

            /*
             * Extract triage result.
             */

            Map<String, Object> triage =
                    getMap(
                            aiResponse,
                            "triage"
                    );


            /*
             * Extract resource decision.
             */

            Map<String, Object> resource =
                    getMap(
                            aiResponse,
                            "resource"
                    );


            /*
             * Extract hospital decision.
             */

            Map<String, Object> hospital =
                    getMap(
                            aiResponse,
                            "hospital"
                    );


            /*
             * Extract conflicts.
             */

            Object conflicts =
                    aiResponse.get("conflicts");


            /*
             * Find an existing response plan
             * or create a new one.
             */

            ResponsePlan responsePlan =
                    responsePlanRepository
                            .findByIncidentId(
                                    incident.getId()
                            )
                            .orElseGet(
                                    ResponsePlan::new
                            );


            /*
             * -----------------------------------------------------
             * SET INCIDENT
             * -----------------------------------------------------
             */

            responsePlan.setIncident(
                    incident
            );


            /*
             * -----------------------------------------------------
             * SET TRIAGE SEVERITY
             * -----------------------------------------------------
             */

            responsePlan.setSeverity(
                    getString(
                            triage,
                            "severity"
                    )
            );


            /*
             * -----------------------------------------------------
             * SET PRIORITY SCORE
             * -----------------------------------------------------
             */

            responsePlan.setPriorityScore(
                    getInteger(
                            triage,
                            "priority_score"
                    )
            );


            /*
             * -----------------------------------------------------
             * SET SELECTED RESOURCE
             * -----------------------------------------------------
             */

            String selectedResource =
                    getString(
                            resource,
                            "selected_resource"
                    );

            System.out.println(
                    "================================================="
            );

            System.out.println(
                    "SELECTED RESOURCE FROM AI:"
            );

            System.out.println(
                    selectedResource
            );

            System.out.println(
                    "================================================="
            );

            responsePlan.setSelectedResource(
                    selectedResource
            );


            /*
             * -----------------------------------------------------
             * SET SELECTED HOSPITAL
             * -----------------------------------------------------
             */

            responsePlan.setSelectedHospital(
                    getString(
                            hospital,
                            "selected_hospital"
                    )
            );


            /*
             * -----------------------------------------------------
             * SET CONFLICTS
             * -----------------------------------------------------
             */

            responsePlan.setConflicts(
                    conflicts != null
                            ? conflicts.toString()
                            : "[]"
            );


            /*
             * -----------------------------------------------------
             * SET STATUS
             * -----------------------------------------------------
             */

            responsePlan.setStatus(
                    ResponsePlanStatus.READY_FOR_APPROVAL
            );


            /*
             * -----------------------------------------------------
             * SET TRIAGE REASONING
             * -----------------------------------------------------
             */

            responsePlan.setReasoning(
                    getString(
                            triage,
                            "reasoning"
                    )
            );


            /*
             * -----------------------------------------------------
             * SAVE COMPLETE AI RESPONSE
             * -----------------------------------------------------
             */

            responsePlan.setFullPlan(
                    aiResponse.toString()
            );


            /*
             * -----------------------------------------------------
             * TIMESTAMPS
             * -----------------------------------------------------
             */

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


            /*
             * -----------------------------------------------------
             * SAVE TO DATABASE
             * -----------------------------------------------------
             */

            responsePlanRepository.save(
                    responsePlan
            );


            System.out.println(
                    "AI response plan saved for incident: "
                            + incident.getId()
            );


        } catch (Exception e) {

            System.err.println(
                    "Failed to save AI response plan "
                            + "for incident: "
                            + incident.getId()
            );

            e.printStackTrace();

            throw new RuntimeException(
                    "Failed to save AI response plan",
                    e
            );
        }
    }


    /*
     * ============================================================
     * HELPER: GET MAP
     * ============================================================
     */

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


    /*
     * ============================================================
     * HELPER: GET STRING
     * ============================================================
     */

    private String getString(
            Map<String, Object> map,
            String key) {

        Object value =
                map.get(key);

        return value != null
                ? value.toString()
                : null;
    }


    /*
     * ============================================================
     * HELPER: GET INTEGER
     * ============================================================
     */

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

                System.err.println(
                        "Invalid integer value for key '"
                                + key
                                + "': "
                                + value
                );
            }
        }


        return null;
    }
}