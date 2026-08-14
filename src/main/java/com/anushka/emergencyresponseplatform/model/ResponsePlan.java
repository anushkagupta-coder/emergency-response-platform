package com.anushka.emergencyresponseplatform.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "response_plans")
public class ResponsePlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(
            name = "incident_id",
            nullable = false,
            unique = true
    )
    private Incident incident;

    private String severity;

    private Integer priorityScore;

    private String selectedResource;

    private String selectedHospital;

    @Column(columnDefinition = "TEXT")
    private String conflicts;

    @Enumerated(EnumType.STRING)
    private ResponsePlanStatus status;

    @Column(columnDefinition = "TEXT")
    private String reasoning;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String fullPlan;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;


    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public ResponsePlan() {
    }


    // =====================================================
    // GETTERS
    // =====================================================

    public Long getId() {
        return id;
    }

    public Incident getIncident() {
        return incident;
    }

    public String getSeverity() {
        return severity;
    }

    public Integer getPriorityScore() {
        return priorityScore;
    }

    public String getSelectedResource() {
        return selectedResource;
    }

    public String getSelectedHospital() {
        return selectedHospital;
    }

    public String getConflicts() {
        return conflicts;
    }

    public ResponsePlanStatus getStatus() {
        return status;
    }

    public String getReasoning() {
        return reasoning;
    }

    public String getFullPlan() {
        return fullPlan;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }


    // =====================================================
    // SETTERS
    // =====================================================

    public void setIncident(Incident incident) {
        this.incident = incident;
    }

    public void setSeverity(String severity) {
        this.severity = severity;
    }

    public void setPriorityScore(Integer priorityScore) {
        this.priorityScore = priorityScore;
    }

    public void setSelectedResource(String selectedResource) {
        this.selectedResource = selectedResource;
    }

    public void setSelectedHospital(String selectedHospital) {
        this.selectedHospital = selectedHospital;
    }

    public void setConflicts(String conflicts) {
        this.conflicts = conflicts;
    }

    public void setStatus(ResponsePlanStatus status) {
        this.status = status;
    }

    public void setReasoning(String reasoning) {
        this.reasoning = reasoning;
    }

    public void setFullPlan(String fullPlan) {
        this.fullPlan = fullPlan;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}