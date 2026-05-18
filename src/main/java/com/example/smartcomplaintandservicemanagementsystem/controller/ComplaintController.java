package com.example.smartcomplaintandservicemanagementsystem.controller;

import com.example.smartcomplaintandservicemanagementsystem.model.Complaint;
import com.example.smartcomplaintandservicemanagementsystem.model.ComplaintStatus;
import com.example.smartcomplaintandservicemanagementsystem.model.User;
import com.example.smartcomplaintandservicemanagementsystem.repository.UserRepository;
import com.example.smartcomplaintandservicemanagementsystem.security.UserDetailsImpl;
import com.example.smartcomplaintandservicemanagementsystem.service.ComplaintService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

    @Autowired
    private ComplaintService complaintService;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public ResponseEntity<?> getComplaints() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User user = userRepository.findById(userDetails.getId()).orElseThrow();

        if (user.getRole().name().equals("ADMIN")) {
            return ResponseEntity.ok(complaintService.getAllComplaints());
        } else if (user.getRole().name().equals("TECHNICIAN")) {
            return ResponseEntity.ok(complaintService.getComplaintsByTechnician(user));
        } else {
            return ResponseEntity.ok(complaintService.getComplaintsByUser(user));
        }
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('USER', 'ADMIN')")
    public ResponseEntity<?> createComplaint(@RequestBody Complaint complaint) {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User user = userRepository.findById(userDetails.getId()).orElseThrow();
        return ResponseEntity.ok(complaintService.createComplaint(complaint, user));
    }

    @PutMapping("/{id}/assign/{technicianId}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<?> assignComplaint(@PathVariable Long id, @PathVariable Long technicianId) {
        return ResponseEntity.ok(complaintService.assignComplaint(id, technicianId));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'TECHNICIAN')")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestParam ComplaintStatus status) {
        return ResponseEntity.ok(complaintService.updateStatus(id, status));
    }

    @PutMapping("/{id}/rate")
    @PreAuthorize("hasAuthority('USER')")
    public ResponseEntity<?> rateComplaint(@PathVariable Long id, @RequestParam Integer rating, @RequestParam String feedback) {
        return ResponseEntity.ok(complaintService.rateComplaint(id, rating, feedback));
    }
}
