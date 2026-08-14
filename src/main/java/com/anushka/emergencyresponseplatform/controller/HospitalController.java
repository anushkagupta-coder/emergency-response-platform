package com.anushka.emergencyresponseplatform.controller;

import com.anushka.emergencyresponseplatform.model.Hospital;
import com.anushka.emergencyresponseplatform.service.HospitalService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/hospitals")
public class HospitalController {

    private final HospitalService hospitalService;

    public HospitalController(HospitalService hospitalService) {
        this.hospitalService = hospitalService;
    }

    @PostMapping
    public ResponseEntity<Hospital> createHospital(
            @RequestBody Hospital hospital) {

        return ResponseEntity.ok(
                hospitalService.createHospital(hospital)
        );
    }

    @GetMapping
    public ResponseEntity<List<Hospital>> getAllHospitals() {

        return ResponseEntity.ok(
                hospitalService.getAllHospitals()
        );
    }

    @GetMapping("/emergency")
    public ResponseEntity<List<Hospital>> getEmergencyHospitals() {

        return ResponseEntity.ok(
                hospitalService.getEmergencyHospitals()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<Hospital> getHospital(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                hospitalService.getHospitalById(id)
        );
    }
}