package com.anushka.emergencyresponseplatform.controller;

import com.anushka.emergencyresponseplatform.model.Incident;
import com.anushka.emergencyresponseplatform.service.IncidentService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/incidents")
public class IncidentController {

    private final IncidentService incidentService;


    // ============================================================
    // CONSTRUCTOR
    // ============================================================

    public IncidentController(
            IncidentService incidentService) {

        this.incidentService =
                incidentService;
    }


    // ============================================================
    // CREATE INCIDENT
    // ============================================================

    @PostMapping
    public ResponseEntity<Incident> createIncident(
            @RequestBody Incident incident,
            Authentication authentication) {


        String userEmail =
                authentication.getName();


        return ResponseEntity.ok(
                incidentService.createIncident(
                        incident,
                        userEmail
                )
        );
    }


    // ============================================================
    // GET ALL INCIDENTS
    // ADMIN ONLY
    // ============================================================

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<List<Incident>> getAllIncidents() {

        return ResponseEntity.ok(
                incidentService.getAllIncidents()
        );
    }


    // ============================================================
    // GET LOGGED-IN USER'S INCIDENTS
    // ============================================================

    @GetMapping("/my")
    public ResponseEntity<List<Incident>> getMyIncidents(
            Authentication authentication) {


        String userEmail =
                authentication.getName();


        return ResponseEntity.ok(
                incidentService.getMyIncidents(
                        userEmail
                )
        );
    }


    // ============================================================
    // GET INCIDENT BY ID
    // ============================================================

    @GetMapping("/{id}")
    public ResponseEntity<Incident> getIncident(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                incidentService.getIncidentById(
                        id
                )
        );
    }


    // ============================================================
    // DELETE INCIDENT
    // ============================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteIncident(
            @PathVariable Long id) {

        incidentService.deleteIncident(
                id
        );

        return ResponseEntity
                .noContent()
                .build();
    }
}