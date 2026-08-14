package com.anushka.emergencyresponseplatform.controller;

import com.anushka.emergencyresponseplatform.model.ResponsePlan;
import com.anushka.emergencyresponseplatform.service.ResponsePlanningService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/response")
public class ResponsePlanningController {

    private final ResponsePlanningService responsePlanningService;

    public ResponsePlanningController(
            ResponsePlanningService responsePlanningService) {

        this.responsePlanningService =
                responsePlanningService;
    }

    @PostMapping("/plan/{incidentId}")
    public ResponseEntity<ResponsePlan> createResponsePlan(
            @PathVariable Long incidentId) {

        return ResponseEntity.ok(
                responsePlanningService
                        .createPlan(incidentId)
        );
    }
}