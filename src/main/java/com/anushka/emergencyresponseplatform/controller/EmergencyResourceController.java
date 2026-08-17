package com.anushka.emergencyresponseplatform.controller;

import com.anushka.emergencyresponseplatform.model.EmergencyResource;
import com.anushka.emergencyresponseplatform.model.ResourceStatus;
import com.anushka.emergencyresponseplatform.repository.EmergencyResourceRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/resources")
public class EmergencyResourceController {

    private final EmergencyResourceRepository resourceRepository;

    public EmergencyResourceController(
            EmergencyResourceRepository resourceRepository) {

        this.resourceRepository = resourceRepository;
    }

    // =====================================================
    // GET ALL RESOURCES
    // =====================================================

    @GetMapping
    public ResponseEntity<List<EmergencyResource>> getAllResources() {

        return ResponseEntity.ok(
                resourceRepository.findAll()
        );
    }

    // =====================================================
    // GET AVAILABLE RESOURCES
    // =====================================================

    @GetMapping("/available")
    public ResponseEntity<List<EmergencyResource>>
    getAvailableResources() {

        return ResponseEntity.ok(
                resourceRepository.findByStatus(
                        ResourceStatus.AVAILABLE
                )
        );
    }

    // =====================================================
    // ADD RESOURCE - ADMIN ONLY
    // =====================================================

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<EmergencyResource> addResource(
            @RequestBody EmergencyResource resource) {

        resource.setStatus(ResourceStatus.AVAILABLE);

        return ResponseEntity.ok(
                resourceRepository.save(resource)
        );
    }

    // =====================================================
    // CHANGE STATUS - ADMIN ONLY
    // =====================================================

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}/status")
    public ResponseEntity<EmergencyResource> updateStatus(
            @PathVariable Long id,
            @RequestParam ResourceStatus status) {

        EmergencyResource resource =
                resourceRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Resource not found: " + id
                                )
                        );

        resource.setStatus(status);

        return ResponseEntity.ok(
                resourceRepository.save(resource)
        );
    }

    // =====================================================
    // DELETE RESOURCE - ADMIN ONLY
    // =====================================================

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteResource(
            @PathVariable Long id) {

        EmergencyResource resource =
                resourceRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Resource not found: " + id
                                )
                        );

        resourceRepository.delete(resource);

        return ResponseEntity.ok(
                "Resource deleted successfully"
        );
    }
}