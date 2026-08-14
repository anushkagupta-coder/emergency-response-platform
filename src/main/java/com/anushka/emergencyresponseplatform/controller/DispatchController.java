package com.anushka.emergencyresponseplatform.controller;

import com.anushka.emergencyresponseplatform.model.DispatchRecommendation;
import com.anushka.emergencyresponseplatform.service.DispatchService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dispatch")
public class DispatchController {

    private final DispatchService dispatchService;

    public DispatchController(
            DispatchService dispatchService) {

        this.dispatchService = dispatchService;
    }

    @GetMapping("/recommend/{incidentId}")
    public ResponseEntity<DispatchRecommendation>
    recommendResource(
            @PathVariable Long incidentId) {

        return ResponseEntity.ok(
                dispatchService.recommendResource(incidentId)
        );
    }
}