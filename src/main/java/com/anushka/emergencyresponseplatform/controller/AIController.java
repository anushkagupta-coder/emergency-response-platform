package com.anushka.emergencyresponseplatform.controller;

import com.anushka.emergencyresponseplatform.service.AIOrchestrationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AIController {

    private final AIOrchestrationService aiOrchestrationService;

    public AIController(
            AIOrchestrationService aiOrchestrationService) {

        this.aiOrchestrationService =
                aiOrchestrationService;
    }

    @PostMapping("/analyze/{incidentId}")
    public ResponseEntity<String> analyzeIncident(
            @PathVariable Long incidentId) {

        return ResponseEntity.ok(
                aiOrchestrationService.analyzeIncident(
                        incidentId
                )
        );
    }
}