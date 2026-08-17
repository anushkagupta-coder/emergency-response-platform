package com.anushka.emergencyresponseplatform.controller;

import com.anushka.emergencyresponseplatform.dto.LoginRequest;
import com.anushka.emergencyresponseplatform.dto.LoginResponse;
import com.anushka.emergencyresponseplatform.model.User;
import com.anushka.emergencyresponseplatform.service.JwtService;
import com.anushka.emergencyresponseplatform.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final JwtService jwtService;

    public AuthController(
            UserService userService,
            JwtService jwtService) {

        this.userService = userService;
        this.jwtService = jwtService;
    }


    // =====================================================
    // REGISTER
    // =====================================================

    @PostMapping("/register")
    public ResponseEntity<User> register(
            @RequestBody User user) {

        return ResponseEntity.ok(
                userService.registerUser(user)
        );
    }


    // =====================================================
    // LOGIN
    // =====================================================

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @RequestBody LoginRequest request) {

        // 1. Verify email + password
        User user = userService.authenticateUser(
                request.getEmail(),
                request.getPassword()
        );

        // 2. Generate JWT
        String token = jwtService.generateToken(
                user.getEmail(),
                user.getRole().name()
        );

        // 3. Send token + safe user information
        LoginResponse response = new LoginResponse(
                token,
                user.getName(),
                user.getEmail(),
                user.getRole().name()
        );

        return ResponseEntity.ok(response);
    }
}