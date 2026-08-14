package com.anushka.emergencyresponseplatform.model;

public class DispatchRecommendation {

    private EmergencyResource resource;

    private double distance;

    private double score;

    private String reason;

    public DispatchRecommendation(
            EmergencyResource resource,
            double distance,
            double score,
            String reason) {

        this.resource = resource;
        this.distance = distance;
        this.score = score;
        this.reason = reason;
    }

    public EmergencyResource getResource() {
        return resource;
    }

    public double getDistance() {
        return distance;
    }

    public double getScore() {
        return score;
    }

    public String getReason() {
        return reason;
    }
}