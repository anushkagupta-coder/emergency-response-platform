package com.anushka.emergencyresponseplatform.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "incidents")
public class Incident {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private IncidentType type;

    @Enumerated(EnumType.STRING)
    private Severity severity;

    private double latitude;

    private double longitude;

    private int peopleAffected;

    private String description;

    @Enumerated(EnumType.STRING)
    private IncidentStatus status;

    private LocalDateTime createdAt;


    // ============================================================
    // USER WHO REPORTED THE INCIDENT
    // ============================================================

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reported_by_id")
    @JsonIgnore
    private User reportedBy;


    // ============================================================
    // CONSTRUCTORS
    // ============================================================

    public Incident() {
    }


    public Incident(
            IncidentType type,
            Severity severity,
            double latitude,
            double longitude,
            int peopleAffected,
            String description) {

        this.type = type;
        this.severity = severity;
        this.latitude = latitude;
        this.longitude = longitude;
        this.peopleAffected = peopleAffected;
        this.description = description;
        this.status = IncidentStatus.ACTIVE;
        this.createdAt = LocalDateTime.now();
    }


    // ============================================================
    // GETTERS
    // ============================================================

    public Long getId() {
        return id;
    }


    public IncidentType getType() {
        return type;
    }


    public Severity getSeverity() {
        return severity;
    }


    public double getLatitude() {
        return latitude;
    }


    public double getLongitude() {
        return longitude;
    }


    public int getPeopleAffected() {
        return peopleAffected;
    }


    public String getDescription() {
        return description;
    }


    public IncidentStatus getStatus() {
        return status;
    }


    public LocalDateTime getCreatedAt() {
        return createdAt;
    }


    public User getReportedBy() {
        return reportedBy;
    }


    // ============================================================
    // SETTERS
    // ============================================================

    public void setType(IncidentType type) {
        this.type = type;
    }


    public void setSeverity(Severity severity) {
        this.severity = severity;
    }


    public void setLatitude(double latitude) {
        this.latitude = latitude;
    }


    public void setLongitude(double longitude) {
        this.longitude = longitude;
    }


    public void setPeopleAffected(int peopleAffected) {
        this.peopleAffected = peopleAffected;
    }


    public void setDescription(String description) {
        this.description = description;
    }


    public void setStatus(IncidentStatus status) {
        this.status = status;
    }


    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }


    public void setReportedBy(User reportedBy) {
        this.reportedBy = reportedBy;
    }
}