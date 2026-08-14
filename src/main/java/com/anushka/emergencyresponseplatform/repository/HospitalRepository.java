package com.anushka.emergencyresponseplatform.repository;

import com.anushka.emergencyresponseplatform.model.Hospital;
import com.anushka.emergencyresponseplatform.model.HospitalStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HospitalRepository
        extends JpaRepository<Hospital, Long> {

    List<Hospital> findByStatus(HospitalStatus status);

    List<Hospital> findByEmergencyAvailableTrue();

}