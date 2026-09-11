package com.anushka.emergencyresponseplatform.model;

import jakarta.persistence.*;

@Entity
@Table(name = "emergency_resources")
public class EmergencyResource {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String resourceCode;

    @Enumerated(EnumType.STRING)
    private ResourceType type;

    @Enumerated(EnumType.STRING)
    private ResourceStatus status;

    @Version
    private Long version;

    private double latitude;

    private double longitude;

    private int capacity;

    private boolean medicalEquipment;

    public EmergencyResource() {
    }

    public EmergencyResource(
            String resourceCode,
            ResourceType type,
            ResourceStatus status,
            double latitude,
            double longitude,
            int capacity,
            boolean medicalEquipment) {

        this.resourceCode = resourceCode;
        this.type = type;
        this.status = status;
        this.latitude = latitude;
        this.longitude = longitude;
        this.capacity = capacity;
        this.medicalEquipment = medicalEquipment;
    }

    public Long getId() {
        return id;
    }

    public String getResourceCode() {
        return resourceCode;
    }

    public void setResourceCode(String resourceCode) {
        this.resourceCode = resourceCode;
    }

    public ResourceType getType() {
        return type;
    }

    public void setType(ResourceType type) {
        this.type = type;
    }

    public ResourceStatus getStatus() {
        return status;
    }

    public void setStatus(ResourceStatus status) {
        this.status = status;
    }

    public double getLatitude() {
        return latitude;
    }

    public void setLatitude(double latitude) {
        this.latitude = latitude;
    }

    public double getLongitude() {
        return longitude;
    }

    public void setLongitude(double longitude) {
        this.longitude = longitude;
    }

    public int getCapacity() {
        return capacity;
    }

    public void setCapacity(int capacity) {
        this.capacity = capacity;
    }

    public boolean isMedicalEquipment() {
        return medicalEquipment;
    }

    public void setMedicalEquipment(boolean medicalEquipment) {
        this.medicalEquipment = medicalEquipment;
    }
}