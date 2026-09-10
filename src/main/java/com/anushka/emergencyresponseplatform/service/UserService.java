package com.anushka.emergencyresponseplatform.service;

import com.anushka.emergencyresponseplatform.model.User;
import com.anushka.emergencyresponseplatform.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.anushka.emergencyresponseplatform.model.UserRole;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // =====================================================
    // REGISTER
    // =====================================================

    public User registerUser(User user) {

        if (userRepository.findByEmail(user.getEmail()).isPresent()) {

            throw new RuntimeException(
                    "Email already registered"
            );
        }

        // Every public registration creates a normal USER.
        // ADMIN accounts should be created separately.
        user.setRole(UserRole.USER);

        // Hash password before saving
        user.setPassword(
                passwordEncoder.encode(
                        user.getPassword()
                )
        );

        return userRepository.save(user);
    }

    // =====================================================
    // LOGIN
    // =====================================================

    public User authenticateUser(
            String email,
            String password) {

        // Find user using email
        User user = userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Invalid email or password"
                        )
                );

        // Check entered password against BCrypt hash
        if (!passwordEncoder.matches(
                password,
                user.getPassword()
        )) {

            throw new RuntimeException(
                    "Invalid email or password"
            );
        }

        return user;
    }
}