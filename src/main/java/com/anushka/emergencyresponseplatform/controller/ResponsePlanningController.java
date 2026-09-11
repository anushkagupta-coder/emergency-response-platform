package com.anushka.emergencyresponseplatform.controller;

import com.anushka.emergencyresponseplatform.model.ResponsePlan;
import com.anushka.emergencyresponseplatform.service.ResponsePlanningService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/response-plans")
public class ResponsePlanningController {

    private final ResponsePlanningService responsePlanningService;

    public ResponsePlanningController(
            ResponsePlanningService responsePlanningService) {

        this.responsePlanningService =
                responsePlanningService;
    }

    // =====================================================
    // GET PENDING RESPONSE PLANS
    // ADMIN ONLY
    // =====================================================

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/pending")
    public ResponseEntity<List<ResponsePlan>> getPendingPlans() {

        return ResponseEntity.ok(
                responsePlanningService.getPendingPlans()
        );
    }

    // =====================================================
    // GET ALL RESPONSE PLANS
    // ADMIN ONLY
    // =====================================================

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/all")
    public ResponseEntity<List<ResponsePlan>> getAllPlans() {

        return ResponseEntity.ok(
                responsePlanningService.getAllPlans()
        );
    }

    // =====================================================
    // VIEW RESPONSE PLAN
    // USER + ADMIN
    // =====================================================

    @GetMapping("/incident/{incidentId}")
    public ResponseEntity<ResponsePlan> getPlan(
            @PathVariable Long incidentId) {

        return ResponseEntity.ok(
                responsePlanningService
                        .getPlanByIncidentId(incidentId)
        );
    }

    // =====================================================
    // APPROVE RESPONSE PLAN
    // ADMIN ONLY
    // =====================================================

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/incident/{incidentId}/approve")
    public ResponseEntity<ResponsePlan> approvePlan(
            @PathVariable Long incidentId) {

        return ResponseEntity.ok(
                responsePlanningService
                        .approvePlan(incidentId)
        );
    }

    // =====================================================
    // REJECT RESPONSE PLAN
    // ADMIN ONLY
    // =====================================================

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/incident/{incidentId}/reject")
    public ResponseEntity<ResponsePlan> rejectPlan(
            @PathVariable Long incidentId) {

        return ResponseEntity.ok(
                responsePlanningService
                        .rejectPlan(incidentId)
        );
    }

    // =====================================================
    // COMPLETE RESPONSE
    // ADMIN ONLY
    // =====================================================

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/incident/{incidentId}/complete")
    public ResponseEntity<ResponsePlan> completePlan(
            @PathVariable Long incidentId) {

        return ResponseEntity.ok(
                responsePlanningService
                        .completeResponse(incidentId)
        );
    }
}