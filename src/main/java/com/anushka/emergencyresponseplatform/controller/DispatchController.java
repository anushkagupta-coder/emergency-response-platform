package com.anushka.emergencyresponseplatform.controller;

import com.anushka.emergencyresponseplatform.model.DispatchRecommendation;
import com.anushka.emergencyresponseplatform.model.EmergencyResource;
import com.anushka.emergencyresponseplatform.service.DispatchService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@PreAuthorize("hasRole('ADMIN')")
@RequestMapping("/api/dispatch")
public class DispatchController {

    private final DispatchService dispatchService;

    public DispatchController(
            DispatchService dispatchService) {

        this.dispatchService = dispatchService;
    }


    // =====================================================
    // GET RESOURCE RECOMMENDATION
    // =====================================================

    @GetMapping("/recommend/{incidentId}")
    public ResponseEntity<DispatchRecommendation>
    recommendResource(
            @PathVariable Long incidentId) {

        return ResponseEntity.ok(
                dispatchService.recommendResource(
                        incidentId
                )
        );
    }


    // =====================================================
    // ACTUALLY DISPATCH RESOURCE
    // =====================================================

    @PostMapping("/{incidentId}")
    public ResponseEntity<EmergencyResource>
    dispatchResource(
            @PathVariable Long incidentId) {

        return ResponseEntity.ok(
                dispatchService.dispatchResource(
                        incidentId
                )
        );
    }
}