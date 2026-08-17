package com.anushka.emergencyresponseplatform.controller;

import com.anushka.emergencyresponseplatform.model.EmergencyResource;
import com.anushka.emergencyresponseplatform.model.ResourceType;
import com.anushka.emergencyresponseplatform.service.EmergencyResourceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;
@PreAuthorize("hasRole('ADMIN')")
@RestController
@RequestMapping("/api/resources")
public class EmergencyResourceController {

    private final EmergencyResourceService resourceService;

    public EmergencyResourceController(
            EmergencyResourceService resourceService) {

        this.resourceService = resourceService;
    }

    @PostMapping
    public ResponseEntity<EmergencyResource> createResource(
            @RequestBody EmergencyResource resource) {

        return ResponseEntity.ok(
                resourceService.createResource(resource)
        );
    }

    @GetMapping
    public ResponseEntity<List<EmergencyResource>> getAllResources() {

        return ResponseEntity.ok(
                resourceService.getAllResources()
        );
    }

    @GetMapping("/available")
    public ResponseEntity<List<EmergencyResource>>
    getAvailableResources() {

        return ResponseEntity.ok(
                resourceService.getAvailableResources()
        );
    }

    @GetMapping("/available/{type}")
    public ResponseEntity<List<EmergencyResource>>
    getAvailableResourcesByType(
            @PathVariable ResourceType type) {

        return ResponseEntity.ok(
                resourceService.getAvailableResourcesByType(type)
        );
    }
}