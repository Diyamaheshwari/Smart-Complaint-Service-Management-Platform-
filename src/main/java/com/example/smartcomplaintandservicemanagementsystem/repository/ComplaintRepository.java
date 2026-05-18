package com.example.smartcomplaintandservicemanagementsystem.repository;

import com.example.smartcomplaintandservicemanagementsystem.model.Complaint;
import com.example.smartcomplaintandservicemanagementsystem.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    List<Complaint> findByCreatedBy(User user);
    List<Complaint> findByAssignedTo(User technician);
    long countByStatus(com.example.smartcomplaintandservicemanagementsystem.model.ComplaintStatus status);
    java.util.List<Complaint> findTop5ByOrderByCreatedAtDesc();
}
