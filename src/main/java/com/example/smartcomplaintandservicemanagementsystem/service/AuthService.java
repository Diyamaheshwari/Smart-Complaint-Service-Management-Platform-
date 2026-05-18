package com.example.smartcomplaintandservicemanagementsystem.service;

import com.example.smartcomplaintandservicemanagementsystem.dto.JwtResponse;
import com.example.smartcomplaintandservicemanagementsystem.dto.LoginRequest;
import com.example.smartcomplaintandservicemanagementsystem.dto.SignupRequest;
import com.example.smartcomplaintandservicemanagementsystem.model.Role;
import com.example.smartcomplaintandservicemanagementsystem.model.User;
import com.example.smartcomplaintandservicemanagementsystem.repository.UserRepository;
import com.example.smartcomplaintandservicemanagementsystem.security.JwtUtils;
import com.example.smartcomplaintandservicemanagementsystem.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuthService {

    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtils jwtUtils;

    @Autowired
    EmailService emailService;

    public JwtResponse authenticateUser(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        List<String> roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        return new JwtResponse(jwt,
                userDetails.getId(),
                userDetails.getEmail(),
                roles);
    }

    public void registerUser(SignupRequest signUpRequest) {
        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            throw new RuntimeException("Error: Email is already in use!");
        }

        // Create new user's account
        User user = new User();
        user.setName(signUpRequest.getName());
        user.setEmail(signUpRequest.getEmail());
        user.setPassword(encoder.encode(signUpRequest.getPassword()));
        user.setContact(signUpRequest.getContact());
        user.setSpecialization(signUpRequest.getSpecialization());

        String strRole = signUpRequest.getRole();
        Role role;

        if (strRole == null) {
            role = Role.USER;
        } else {
            switch (strRole.toUpperCase()) {
                case "ADMIN" -> role = Role.ADMIN;
                case "TECHNICIAN" -> role = Role.TECHNICIAN;
                default -> role = Role.USER;
            }
        }

        user.setRole(role);
        userRepository.save(user);
        emailService.sendWelcomeEmail(user.getEmail(), user.getName());
    }
}
