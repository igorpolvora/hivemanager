package com.hrautomation.backend.service;

import com.hrautomation.backend.dto.LoginRequest;
import com.hrautomation.backend.dto.LoginResponse;
import com.hrautomation.backend.dto.RegisterRequest;
import com.hrautomation.backend.entity.AuthUser;
import com.hrautomation.backend.repository.AuthUserRepository;
import com.hrautomation.backend.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final AuthUserRepository authUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public LoginResponse register(RegisterRequest request) {
        // Check if email already exists
        if (authUserRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Email already registered");
        }

        // Create new user
        AuthUser authUser = new AuthUser();
        authUser.setEmail(request.getEmail());
        authUser.setPassword(passwordEncoder.encode(request.getPassword()));
        authUser.setFullName(request.getFullName());
        authUser.setRole("USER");

        authUser = authUserRepository.save(authUser);

        // Generate token
        String token = jwtUtil.generateToken(authUser.getEmail(), authUser.getId().toString());

        return new LoginResponse(
                token,
                authUser.getEmail(),
                authUser.getFullName(),
                authUser.getId().toString(),
                authUser.getRole()
        );
    }

    public LoginResponse login(LoginRequest request) {
        // Find user by email
        Optional<AuthUser> authUserOpt = authUserRepository.findByEmail(request.getEmail());
        if (authUserOpt.isEmpty()) {
            throw new IllegalArgumentException("Email or password incorrect");
        }

        AuthUser authUser = authUserOpt.get();

        // Verify password
        if (!passwordEncoder.matches(request.getPassword(), authUser.getPassword())) {
            throw new IllegalArgumentException("Email or password incorrect");
        }

        // Generate token
        String token = jwtUtil.generateToken(authUser.getEmail(), authUser.getId().toString());

        return new LoginResponse(
                token,
                authUser.getEmail(),
                authUser.getFullName(),
                authUser.getId().toString(),
                authUser.getRole()
        );
    }
}
