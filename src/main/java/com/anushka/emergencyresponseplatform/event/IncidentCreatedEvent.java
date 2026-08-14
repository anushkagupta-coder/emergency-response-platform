package com.anushka.emergencyresponseplatform.event;

public class IncidentCreatedEvent {

    private final Long incidentId;

    public IncidentCreatedEvent(Long incidentId) {
        this.incidentId = incidentId;
    }

    public Long getIncidentId() {
        return incidentId;
    }
}