package com.anushka.emergencyresponseplatform.service;

import com.anushka.emergencyresponseplatform.event.IncidentCreatedEvent;
import com.anushka.emergencyresponseplatform.model.Incident;
import com.anushka.emergencyresponseplatform.model.IncidentStatus;
import com.anushka.emergencyresponseplatform.repository.IncidentRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class IncidentService {

    private final IncidentRepository incidentRepository;
    private final ApplicationEventPublisher eventPublisher;

    public IncidentService(
            IncidentRepository incidentRepository,
            ApplicationEventPublisher eventPublisher) {

        this.incidentRepository = incidentRepository;
        this.eventPublisher = eventPublisher;
    }

    public Incident createIncident(Incident incident) {

        // Set default status
        if (incident.getStatus() == null) {
            incident.setStatus(IncidentStatus.ACTIVE);
        }

        // Set creation time
        if (incident.getCreatedAt() == null) {
            incident.setCreatedAt(LocalDateTime.now());
        }

        // Save incident to MySQL
        Incident savedIncident =
                incidentRepository.save(incident);

        // Publish event AFTER incident has been saved
        eventPublisher.publishEvent(
                new IncidentCreatedEvent(
                        savedIncident.getId()
                )
        );

        return savedIncident;
    }

    public List<Incident> getAllIncidents() {

        return incidentRepository.findAll();
    }

    public Incident getIncidentById(Long id) {

        return incidentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Incident not found with id: " + id
                        )
                );
    }

    public void deleteIncident(Long id) {

        incidentRepository.deleteById(id);
    }
}