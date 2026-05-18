package com.example.smartcomplaintandservicemanagementsystem.controller;

import com.example.smartcomplaintandservicemanagementsystem.model.Role;
import com.example.smartcomplaintandservicemanagementsystem.model.User;
import com.example.smartcomplaintandservicemanagementsystem.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    @PreAuthorize("hasAuthority('ADMIN')")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @GetMapping("/role/{role}")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'USER', 'TECHNICIAN')")
    public List<User> getUsersByRole(@PathVariable Role role) {
        return userRepository.findByRole(role);
    }

    @PutMapping("/{id}/verify")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<?> verifyTechnician(@PathVariable Long id) {
        User user = userRepository.findById(id).orElseThrow();
        user.setVerified(true);
        userRepository.save(user);
        return ResponseEntity.ok(new com.example.smartcomplaintandservicemanagementsystem.dto.MessageResponse("Technician verified successfully!"));
    }

    @PutMapping("/{id}/toggle-status")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<?> toggleUserStatus(@PathVariable Long id) {
        User user = userRepository.findById(id).orElseThrow();
        user.setActive(!user.isActive());
        userRepository.save(user);
        return ResponseEntity.ok(new com.example.smartcomplaintandservicemanagementsystem.dto.MessageResponse("User status updated successfully!"));
    }
}
