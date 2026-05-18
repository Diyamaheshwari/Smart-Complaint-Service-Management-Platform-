package com.example.smartcomplaintandservicemanagementsystem.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendSimpleEmail(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("smartsolve@management.com");
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send email to " + to + ": " + e.getMessage());
        }
    }

    public void sendWelcomeEmail(String to, String name) {
        String subject = "Welcome to SmartSolve!";
        String body = "Hi " + name + ",\n\nWelcome to our Smart Complaint & Service Management System. You can now register and track your service requests easily.\n\nBest Regards,\nSmartSolve Team";
        sendSimpleEmail(to, subject, body);
    }

    public void sendAssignmentEmail(String to, String title, String techName) {
        String subject = "Complaint Assigned: " + title;
        String body = "Your complaint '" + title + "' has been assigned to " + techName + ".\nThey will start working on it soon.\n\nBest Regards,\nSmartSolve Team";
        sendSimpleEmail(to, subject, body);
    }

    public void sendStatusUpdateEmail(String to, String title, String status) {
        String subject = "Complaint Update: " + title;
        String body = "The status of your complaint '" + title + "' has been updated to: " + status + ".\n\nBest Regards,\nSmartSolve Team";
        sendSimpleEmail(to, subject, body);
    }
}
