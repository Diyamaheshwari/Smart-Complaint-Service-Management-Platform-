package com.example.smartcomplaintandservicemanagementsystem.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DashboardStats {
    private long totalComplaints;
    private long pendingComplaints;
    private long inProgressComplaints;
    private long resolvedComplaints;
    private int resolutionRate;
    private int activeTechnicians;
    private int avgResponseTime; // in minutes

    public DashboardStats(long totalComplaints, long pendingComplaints, long inProgressComplaints, long resolvedComplaints) {
        this.totalComplaints = totalComplaints;
        this.pendingComplaints = pendingComplaints;
        this.inProgressComplaints = inProgressComplaints;
        this.resolvedComplaints = resolvedComplaints;
        this.resolutionRate = totalComplaints > 0 ? (int) ((resolvedComplaints * 100) / totalComplaints) : 0;
    }

    public DashboardStats(long totalComplaints, long pendingComplaints, long inProgressComplaints, long resolvedComplaints, 
                          int resolutionRate, int activeTechnicians, int avgResponseTime) {
        this.totalComplaints = totalComplaints;
        this.pendingComplaints = pendingComplaints;
        this.inProgressComplaints = inProgressComplaints;
        this.resolvedComplaints = resolvedComplaints;
        this.resolutionRate = resolutionRate;
        this.activeTechnicians = activeTechnicians;
        this.avgResponseTime = avgResponseTime;
    }
}
