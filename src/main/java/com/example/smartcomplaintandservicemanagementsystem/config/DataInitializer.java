package com.example.smartcomplaintandservicemanagementsystem.config;

import com.example.smartcomplaintandservicemanagementsystem.model.Role;
import com.example.smartcomplaintandservicemanagementsystem.model.User;
import com.example.smartcomplaintandservicemanagementsystem.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private com.example.smartcomplaintandservicemanagementsystem.repository.CategoryRepository categoryRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Seed Categories
        if (categoryRepository.count() == 0) {
            categoryRepository.save(new com.example.smartcomplaintandservicemanagementsystem.model.Category(null, "Hardware", "Computer hardware issues"));
            categoryRepository.save(new com.example.smartcomplaintandservicemanagementsystem.model.Category(null, "Software", "Software and application bugs"));
            categoryRepository.save(new com.example.smartcomplaintandservicemanagementsystem.model.Category(null, "Network", "Internet and connectivity problems"));
            categoryRepository.save(new com.example.smartcomplaintandservicemanagementsystem.model.Category(null, "Security", "Access control and security threats"));
            System.out.println("Default Categories created.");
        }

        if (!userRepository.existsByEmail("admin@example.com")) {
            User admin = new User();
            admin.setName("Admin User");
            admin.setEmail("admin@example.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole(Role.ADMIN);
            admin.setContact("1234567890");
            userRepository.save(admin);
            System.out.println("Default Admin User created: admin@example.com / admin123");
        }
    }
}
