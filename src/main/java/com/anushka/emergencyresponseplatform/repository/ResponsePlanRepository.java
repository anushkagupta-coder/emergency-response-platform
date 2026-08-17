package com.anushka.emergencyresponseplatform.repository;

import com.anushka.emergencyresponseplatform.model.ResponsePlan;
import com.anushka.emergencyresponseplatform.model.ResponsePlanStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ResponsePlanRepository
        extends JpaRepository<ResponsePlan, Long> {

    Optional<ResponsePlan> findByIncidentId(Long incidentId);

    List<ResponsePlan> findByStatus(
            ResponsePlanStatus status
    );
}