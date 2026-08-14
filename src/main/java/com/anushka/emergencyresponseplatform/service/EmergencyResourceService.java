package com.anushka.emergencyresponseplatform.service;

import com.anushka.emergencyresponseplatform.model.EmergencyResource;
import com.anushka.emergencyresponseplatform.model.ResourceStatus;
import com.anushka.emergencyresponseplatform.model.ResourceType;
import com.anushka.emergencyresponseplatform.repository.EmergencyResourceRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EmergencyResourceService {

    private final EmergencyResourceRepository repository;

    public EmergencyResourceService(
            EmergencyResourceRepository repository) {
        this.repository = repository;
    }

    public EmergencyResource createResource(
            EmergencyResource resource) {

        return repository.save(resource);
    }

    public List<EmergencyResource> getAllResources() {

        return repository.findAll();
    }

    public List<EmergencyResource> getAvailableResources() {

        return repository.findByStatus(ResourceStatus.AVAILABLE);
    }

    public List<EmergencyResource> getAvailableResourcesByType(
            ResourceType type) {

        return repository.findByTypeAndStatus(
                type,
                ResourceStatus.AVAILABLE
        );
    }
}