package com.anushka.emergencyresponseplatform.model;

import jakarta.persistence.*;

@Entity
@Table(name = "hospitals")
public class Hospital {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    private HospitalType type;

    @Enumerated(EnumType.STRING)
    private HospitalStatus status;

    private double latitude;

    private double longitude;

    private int totalBeds;

    private int availableBeds;

    private int icuBeds;

    private int availableIcuBeds;

    private boolean emergencyAvailable;

    public Hospital() {
    }

    public Hospital(
            String name,
            HospitalType type,
            HospitalStatus status,
            double latitude,
            double longitude,
            int totalBeds,
            int availableBeds,
            int icuBeds,
            int availableIcuBeds,
            boolean emergencyAvailable) {

        this.name = name;
        this.type = type;
        this.status = status;
        this.latitude = latitude;
        this.longitude = longitude;
        this.totalBeds = totalBeds;
        this.availableBeds = availableBeds;
        this.icuBeds = icuBeds;
        this.availableIcuBeds = availableIcuBeds;
        this.emergencyAvailable = emergencyAvailable;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public HospitalType getType() {
        return type;
    }

    public void setType(HospitalType type) {
        this.type = type;
    }

    public HospitalStatus getStatus() {
        return status;
    }

    public void setStatus(HospitalStatus status) {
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

    public int getTotalBeds() {
        return totalBeds;
    }

    public void setTotalBeds(int totalBeds) {
        this.totalBeds = totalBeds;
    }

    public int getAvailableBeds() {
        return availableBeds;
    }

    public void setAvailableBeds(int availableBeds) {
        this.availableBeds = availableBeds;
    }

    public int getIcuBeds() {
        return icuBeds;
    }

    public void setIcuBeds(int icuBeds) {
        this.icuBeds = icuBeds;
    }

    public int getAvailableIcuBeds() {
        return availableIcuBeds;
    }

    public void setAvailableIcuBeds(int availableIcuBeds) {
        this.availableIcuBeds = availableIcuBeds;
    }

    public boolean isEmergencyAvailable() {
        return emergencyAvailable;
    }

    public void setEmergencyAvailable(boolean emergencyAvailable) {
        this.emergencyAvailable = emergencyAvailable;
    }
}