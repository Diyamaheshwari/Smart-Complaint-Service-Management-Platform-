package com.example.smartcomplaintandservicemanagementsystem.controller;

import com.example.smartcomplaintandservicemanagementsystem.dto.DashboardStats;
import com.example.smartcomplaintandservicemanagementsystem.model.Complaint;
import com.example.smartcomplaintandservicemanagementsystem.model.User;
import com.example.smartcomplaintandservicemanagementsystem.repository.ComplaintRepository;
import com.example.smartcomplaintandservicemanagementsystem.repository.UserRepository;
import com.example.smartcomplaintandservicemanagementsystem.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @Autowired
    private ComplaintRepository complaintRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/stats")
    public ResponseEntity<?> getDashboardData() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User user = userRepository.findById(userDetails.getId()).orElseThrow();
        
        long total, pending, inProgress, resolved;
        List<Complaint> recent;
        List<Complaint> allRelevantComplaints;

        if (user.getRole() == com.example.smartcomplaintandservicemanagementsystem.model.Role.ADMIN) {
            allRelevantComplaints = complaintRepository.findAll();
            total = allRelevantComplaints.size();
            pending = allRelevantComplaints.stream().filter(c -> c.getStatus() == com.example.smartcomplaintandservicemanagementsystem.model.ComplaintStatus.PENDING).count();
            inProgress = allRelevantComplaints.stream().filter(c -> c.getStatus() == com.example.smartcomplaintandservicemanagementsystem.model.ComplaintStatus.IN_PROGRESS).count();
            resolved = allRelevantComplaints.stream().filter(c -> c.getStatus() == com.example.smartcomplaintandservicemanagementsystem.model.ComplaintStatus.RESOLVED).count();
            recent = complaintRepository.findTop5ByOrderByCreatedAtDesc();
        } else if (user.getRole() == com.example.smartcomplaintandservicemanagementsystem.model.Role.TECHNICIAN) {
            allRelevantComplaints = complaintRepository.findByAssignedTo(user);
            total = allRelevantComplaints.size();
            pending = allRelevantComplaints.stream().filter(c -> c.getStatus() == com.example.smartcomplaintandservicemanagementsystem.model.ComplaintStatus.PENDING).count();
            inProgress = allRelevantComplaints.stream().filter(c -> c.getStatus() == com.example.smartcomplaintandservicemanagementsystem.model.ComplaintStatus.IN_PROGRESS).count();
            resolved = allRelevantComplaints.stream().filter(c -> c.getStatus() == com.example.smartcomplaintandservicemanagementsystem.model.ComplaintStatus.RESOLVED).count();
            recent = allRelevantComplaints.stream().sorted((c1, c2) -> c2.getCreatedAt().compareTo(c1.getCreatedAt())).limit(5).collect(Collectors.toList());
        } else {
            allRelevantComplaints = complaintRepository.findByCreatedBy(user);
            total = allRelevantComplaints.size();
            pending = allRelevantComplaints.stream().filter(c -> c.getStatus() == com.example.smartcomplaintandservicemanagementsystem.model.ComplaintStatus.PENDING).count();
            inProgress = allRelevantComplaints.stream().filter(c -> c.getStatus() == com.example.smartcomplaintandservicemanagementsystem.model.ComplaintStatus.IN_PROGRESS).count();
            resolved = allRelevantComplaints.stream().filter(c -> c.getStatus() == com.example.smartcomplaintandservicemanagementsystem.model.ComplaintStatus.RESOLVED).count();
            recent = allRelevantComplaints.stream().sorted((c1, c2) -> c2.getCreatedAt().compareTo(c1.getCreatedAt())).limit(5).collect(Collectors.toList());
        }

        Map<String, Long> categoryStats = allRelevantComplaints.stream()
            .collect(Collectors.groupingBy(c -> c.getCategory().getName(), Collectors.counting()));

        int resolutionRate = total > 0 ? (int) ((resolved * 100) / total) : 0;
        int activeTechs = (int) userRepository.findByRole(com.example.smartcomplaintandservicemanagementsystem.model.Role.TECHNICIAN).stream().filter(User::isActive).count();
        
        // Mocking response time for now, or could calculate if we had resolution timestamps
        int avgResponseTime = 45; 

        DashboardStats statsDto = new DashboardStats(total, pending, inProgress, resolved, resolutionRate, activeTechs, avgResponseTime);

        return ResponseEntity.ok(Map.of(
            "stats", statsDto,
            "recent", recent,
            "categoryStats", categoryStats
        ));
    }
}
