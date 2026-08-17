package com.anushka.emergencyresponseplatform.service;

import com.anushka.emergencyresponseplatform.event.IncidentCreatedEvent;
import com.anushka.emergencyresponseplatform.model.Incident;
import com.anushka.emergencyresponseplatform.model.IncidentStatus;
import com.anushka.emergencyresponseplatform.model.User;
import com.anushka.emergencyresponseplatform.repository.IncidentRepository;
import com.anushka.emergencyresponseplatform.repository.UserRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class IncidentService {

    private final IncidentRepository incidentRepository;

    private final UserRepository userRepository;

    private final ApplicationEventPublisher eventPublisher;


    // ============================================================
    // CONSTRUCTOR
    // ============================================================

    public IncidentService(
            IncidentRepository incidentRepository,
            UserRepository userRepository,
            ApplicationEventPublisher eventPublisher) {

        this.incidentRepository =
                incidentRepository;

        this.userRepository =
                userRepository;

        this.eventPublisher =
                eventPublisher;
    }


    // ============================================================
    // CREATE INCIDENT
    // ============================================================

    public Incident createIncident(
            Incident incident,
            String userEmail) {


        // --------------------------------------------------------
        // Find logged-in user
        // --------------------------------------------------------

        User user =
                userRepository
                        .findByEmail(userEmail)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found with email: "
                                                + userEmail
                                )
                        );


        // --------------------------------------------------------
        // Connect incident to user
        // --------------------------------------------------------

        incident.setReportedBy(user);


        // --------------------------------------------------------
        // Set default status
        // --------------------------------------------------------

        if (incident.getStatus() == null) {

            incident.setStatus(
                    IncidentStatus.ACTIVE
            );
        }


        // --------------------------------------------------------
        // Set creation time
        // --------------------------------------------------------

        if (incident.getCreatedAt() == null) {

            incident.setCreatedAt(
                    LocalDateTime.now()
            );
        }


        // --------------------------------------------------------
        // Save incident
        // --------------------------------------------------------

        Incident savedIncident =
                incidentRepository.save(
                        incident
                );


        // --------------------------------------------------------
        // Publish AI event AFTER saving
        // --------------------------------------------------------

        eventPublisher.publishEvent(
                new IncidentCreatedEvent(
                        savedIncident.getId()
                )
        );


        return savedIncident;
    }


    // ============================================================
    // GET ALL INCIDENTS
    // ============================================================

    public List<Incident> getAllIncidents() {

        return incidentRepository.findAll();
    }


    // ============================================================
    // GET USER'S INCIDENTS
    // ============================================================

    public List<Incident> getMyIncidents(
            String userEmail) {

        return incidentRepository
                .findByReportedByEmail(
                        userEmail
                );
    }


    // ============================================================
    // GET INCIDENT BY ID
    // ============================================================

    public Incident getIncidentById(
            Long id) {

        return incidentRepository
                .findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Incident not found with id: "
                                        + id
                        )
                );
    }


    // ============================================================
    // DELETE INCIDENT
    // ============================================================

    public void deleteIncident(
            Long id) {

        incidentRepository.deleteById(
                id
        );
    }
}