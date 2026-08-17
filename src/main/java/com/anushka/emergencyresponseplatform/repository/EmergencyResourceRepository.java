package com.anushka.emergencyresponseplatform.repository;

import com.anushka.emergencyresponseplatform.model.EmergencyResource;
import com.anushka.emergencyresponseplatform.model.ResourceStatus;
import com.anushka.emergencyresponseplatform.model.ResourceType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EmergencyResourceRepository
        extends JpaRepository<EmergencyResource, Long> {

    List<EmergencyResource> findByStatus(
            ResourceStatus status
    );

    List<EmergencyResource> findByTypeAndStatus(
            ResourceType type,
            ResourceStatus status
    );
}