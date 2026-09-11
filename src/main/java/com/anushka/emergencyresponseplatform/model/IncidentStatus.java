package com.anushka.emergencyresponseplatform.model;

public enum IncidentStatus {

    PENDING,       // Created, not yet analyzed
    ACTIVE,        // Legacy / general active state
    ANALYZING,     // AI analysis in progress
    DISPATCHED,    // Resource has been dispatched
    IN_PROGRESS,   // Responder is on-scene
    RESOLVED,      // Incident resolved
    COMPLETED,     // Response fully completed
    CANCELLED      // Incident cancelled
}