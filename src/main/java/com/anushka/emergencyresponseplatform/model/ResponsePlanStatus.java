package com.anushka.emergencyresponseplatform.model;

public enum ResponsePlanStatus {

    PENDING,            // Plan not yet created
    ANALYZING,          // AI analysis in progress
    READY_FOR_APPROVAL, // AI analysis done, awaiting admin
    APPROVED,           // Admin approved
    REJECTED,           // Admin rejected
    DISPATCHED,         // Resource dispatched
    COMPLETED,          // Response completed
    CANCELLED,          // Plan cancelled
    SUPERSEDED          // Replaced by a new plan
}