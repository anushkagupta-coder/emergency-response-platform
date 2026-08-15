package com.anushka.emergencyresponseplatform.controller;

import com.anushka.emergencyresponseplatform.model.ResponsePlan;
import com.anushka.emergencyresponseplatform.service.ResponsePlanningService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/response-plans")
public class ResponsePlanningController {

    private final ResponsePlanningService responsePlanningService;

    public ResponsePlanningController(
            ResponsePlanningService responsePlanningService) {

        this.responsePlanningService =
                responsePlanningService;
    }

    @GetMapping("/incident/{incidentId}")
    public ResponseEntity<ResponsePlan> getPlan(
            @PathVariable Long incidentId) {

        return ResponseEntity.ok(
                responsePlanningService
                        .getPlanByIncidentId(incidentId)
        );
    }

    @PostMapping("/incident/{incidentId}/approve")
    public ResponseEntity<ResponsePlan> approvePlan(
            @PathVariable Long incidentId) {

        return ResponseEntity.ok(
                responsePlanningService
                        .approvePlan(incidentId)
        );
    }

    @PostMapping("/incident/{incidentId}/reject")
    public ResponseEntity<ResponsePlan> rejectPlan(
            @PathVariable Long incidentId) {

        return ResponseEntity.ok(
                responsePlanningService
                        .rejectPlan(incidentId)
        );
    }
}