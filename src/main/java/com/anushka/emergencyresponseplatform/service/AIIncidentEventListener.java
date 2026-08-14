package com.anushka.emergencyresponseplatform.service;

import com.anushka.emergencyresponseplatform.event.IncidentCreatedEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class AIIncidentEventListener {

    private final AIOrchestrationService aiOrchestrationService;

    public AIIncidentEventListener(
            AIOrchestrationService aiOrchestrationService) {

        this.aiOrchestrationService =
                aiOrchestrationService;
    }

    @EventListener
    public void handleIncidentCreated(
            IncidentCreatedEvent event) {

        Long incidentId =
                event.getIncidentId();

        System.out.println(
                "🚨 New incident detected: "
                        + incidentId
        );

        aiOrchestrationService.analyzeIncident(
                incidentId
        );
    }
}