package com.anushka.emergencyresponseplatform.service;

import com.anushka.emergencyresponseplatform.model.Hospital;
import com.anushka.emergencyresponseplatform.repository.HospitalRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class HospitalService {

    private final HospitalRepository hospitalRepository;

    public HospitalService(HospitalRepository hospitalRepository) {
        this.hospitalRepository = hospitalRepository;
    }

    public Hospital createHospital(Hospital hospital) {
        return hospitalRepository.save(hospital);
    }

    public List<Hospital> getAllHospitals() {
        return hospitalRepository.findAll();
    }

    public List<Hospital> getEmergencyHospitals() {
        return hospitalRepository.findByEmergencyAvailableTrue();
    }

    public Hospital getHospitalById(Long id) {
        return hospitalRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Hospital not found"));
    }
}