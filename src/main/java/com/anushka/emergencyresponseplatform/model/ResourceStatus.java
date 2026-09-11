package com.anushka.emergencyresponseplatform.model;

public enum ResourceStatus {

    AVAILABLE,
    DISPATCHED,
    IN_PROGRESS, // Actively on-scene
    BUSY,
    OFFLINE
}