package com.anushka.emergencyresponseplatform.repository;

import com.anushka.emergencyresponseplatform.model.Incident;
import com.anushka.emergencyresponseplatform.model.IncidentStatus;
import com.anushka.emergencyresponseplatform.model.Severity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IncidentRepository extends JpaRepository<Incident, Long> {

    List<Incident> findByStatus(IncidentStatus status);

    List<Incident> findBySeverity(Severity severity);
}