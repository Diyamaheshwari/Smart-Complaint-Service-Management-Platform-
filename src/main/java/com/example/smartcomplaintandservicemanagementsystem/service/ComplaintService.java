package com.example.smartcomplaintandservicemanagementsystem.service;

import com.example.smartcomplaintandservicemanagementsystem.model.*;
import com.example.smartcomplaintandservicemanagementsystem.repository.ComplaintRepository;
import com.example.smartcomplaintandservicemanagementsystem.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ComplaintService {

    @Autowired
    private ComplaintRepository complaintRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private com.example.smartcomplaintandservicemanagementsystem.repository.CategoryRepository categoryRepository;

    public Complaint createComplaint(Complaint complaint, User user) {
        try {
            if (complaint.getCategory() != null && complaint.getCategory().getId() != null) {
                Category category = categoryRepository.findById(complaint.getCategory().getId())
                        .orElseThrow(() -> new RuntimeException("Category not found with ID: " + complaint.getCategory().getId()));
                complaint.setCategory(category);
            }
            complaint.setCreatedBy(user);
            complaint.setStatus(ComplaintStatus.PENDING);
            Complaint saved = complaintRepository.save(complaint);
            messagingTemplate.convertAndSend("/topic/complaints", saved);
            return saved;
        } catch (Exception e) {
            System.err.println("Error creating complaint: " + e.getMessage());
            throw new RuntimeException("Failed to save complaint: " + e.getMessage());
        }
    }

    public List<Complaint> getAllComplaints() {
        return complaintRepository.findAll();
    }

    public List<Complaint> getComplaintsByUser(User user) {
        return complaintRepository.findByCreatedBy(user);
    }

    public List<Complaint> getComplaintsByTechnician(User technician) {
        return complaintRepository.findByAssignedTo(technician);
    }

    public Complaint getComplaintById(Long id) {
        return complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
    }

    public Complaint assignComplaint(Long complaintId, Long technicianId) {
        Complaint complaint = getComplaintById(complaintId);
        User technician = userRepository.findById(technicianId)
                .orElseThrow(() -> new RuntimeException("Technician not found"));
        
        if (technician.getRole() != Role.TECHNICIAN) {
            throw new RuntimeException("User is not a technician");
        }

        complaint.setAssignedTo(technician);
        complaint.setStatus(ComplaintStatus.IN_PROGRESS);
        Complaint saved = complaintRepository.save(complaint);
        emailService.sendAssignmentEmail(complaint.getCreatedBy().getEmail(), complaint.getTitle(), technician.getName());
        messagingTemplate.convertAndSend("/topic/complaints", saved);
        return saved;
    }

    public Complaint updateStatus(Long complaintId, ComplaintStatus status) {
        Complaint complaint = getComplaintById(complaintId);
        complaint.setStatus(status);
        Complaint saved = complaintRepository.save(complaint);
        emailService.sendStatusUpdateEmail(complaint.getCreatedBy().getEmail(), complaint.getTitle(), status.name());
        messagingTemplate.convertAndSend("/topic/complaints", saved);
        return saved;
    }

    public Complaint rateComplaint(Long complaintId, Integer rating, String feedback) {
        Complaint complaint = getComplaintById(complaintId);
        if (complaint.getStatus() != ComplaintStatus.RESOLVED) {
            throw new RuntimeException("Complaint must be resolved before rating");
        }
        complaint.setRating(rating);
        complaint.setFeedback(feedback);
        return complaintRepository.save(complaint);
    }
}
