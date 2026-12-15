package com.developer.edusync.services;

import com.developer.edusync.entity.User;
import com.developer.edusync.repositories.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User registerUser(User user) {
        if (user.getEmail() == null || user.getEmail().isBlank()) {
            throw new IllegalArgumentException("Email is required");
        }
        String normalizedEmail = user.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("Email already registered");
        }
        user.setEmail(normalizedEmail);

        // Normalize blank studentId to null so multiple faculty/students without one don't collide
        if (user.getStudentId() != null && user.getStudentId().isBlank()) {
            user.setStudentId(null);
        } else if (user.getStudentId() != null) {
            user.setStudentId(user.getStudentId().trim());
            if (userRepository.findByStudentId(user.getStudentId()).isPresent()) {
                throw new IllegalArgumentException("Student ID already registered");
            }
        }

        // Prevent self-assigning ADMIN during public registration
        String requestedRole = user.getRole() != null ? user.getRole().trim().toUpperCase() : "STUDENT";
        if (!requestedRole.equals("STUDENT") && !requestedRole.equals("FACULTY")) {
            requestedRole = "STUDENT";
        }
        user.setRole(requestedRole);

        if (user.getPassword() == null || user.getPassword().isBlank()) {
            throw new IllegalArgumentException("Password is required");
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        return userRepository.save(user);
    }

    public User loginUser(String email, String password) {
        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        String storedPassword = user.getPassword();
        boolean isBcrypt = storedPassword != null && storedPassword.startsWith("$2");

        if (isBcrypt) {
            if (!passwordEncoder.matches(password, storedPassword)) {
                throw new IllegalArgumentException("Invalid email or password");
            }
        } else {
            // Backward compatibility for existing plaintext rows in MySQL: verify & upgrade to BCrypt
            if (storedPassword == null || !storedPassword.equals(password)) {
                throw new IllegalArgumentException("Invalid email or password");
            }
            user.setPassword(passwordEncoder.encode(password));
            user = userRepository.save(user);
        }

        return user;
    }

    public User updateProfilePicture(Long id, MultipartFile file) {
        try {
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));

            String uploadDirectory = "uploads/profile/";
            Path uploadPath = Paths.get(uploadDirectory);
            Files.createDirectories(uploadPath);

            if (user.getProfilePictureUrl() != null && user.getProfilePictureUrl().startsWith("/uploads/profile/")) {
                String existingFileName = user.getProfilePictureUrl().replace("/uploads/profile/", "");
                Path existingFilePath = uploadPath.resolve(existingFileName).normalize();
                if (existingFilePath.startsWith(uploadPath.normalize())) {
                    try {
                        Files.deleteIfExists(existingFilePath);
                    } catch (IOException ignored) {
                    }
                }
            }

            String originalName = file.getOriginalFilename() != null
                    ? file.getOriginalFilename().replaceAll("[^a-zA-Z0-9._-]", "_")
                    : "avatar.png";
            String fileName = id + "_" + System.currentTimeMillis() + "_" + originalName;
            Path filePath = uploadPath.resolve(fileName);
            Files.write(filePath, file.getBytes());

            user.setProfilePictureUrl("/uploads/profile/" + fileName);
            return userRepository.save(user);

        } catch (IOException e) {
            throw new RuntimeException("Failed to upload profile picture: " + e.getMessage());
        }
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public List<User> getUsersByYear(String year) {
        return userRepository.findByYear(year);
    }

    public Optional<User> getUserByStudentId(String studentId) {
        return userRepository.findByStudentId(studentId);
    }

    // Preserves stored BCrypt password and role when profile fields are updated
    public User updateUser(User incoming) {
        if (incoming.getId() == null) {
            throw new IllegalArgumentException("User ID is required for update");
        }
        User existing = userRepository.findById(incoming.getId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (incoming.getName() != null && !incoming.getName().isBlank()) {
            existing.setName(incoming.getName().trim());
        }
        if (incoming.getEmail() != null && !incoming.getEmail().isBlank()) {
            String newEmail = incoming.getEmail().trim().toLowerCase();
            if (!newEmail.equals(existing.getEmail()) && userRepository.existsByEmail(newEmail)) {
                throw new IllegalArgumentException("Email already in use");
            }
            existing.setEmail(newEmail);
        }
        if (incoming.getStudentId() != null) {
            String newSid = incoming.getStudentId().isBlank() ? null : incoming.getStudentId().trim();
            if (newSid != null && !newSid.equals(existing.getStudentId())
                    && userRepository.findByStudentId(newSid).isPresent()) {
                throw new IllegalArgumentException("Student ID already in use");
            }
            existing.setStudentId(newSid);
        }
        if (incoming.getDepartment() != null) {
            existing.setDepartment(incoming.getDepartment().trim());
        }
        if (incoming.getYear() != null) {
            existing.setYear(incoming.getYear().trim());
        }
        if (incoming.getPassword() != null && !incoming.getPassword().isBlank()) {
            existing.setPassword(passwordEncoder.encode(incoming.getPassword()));
        }

        return userRepository.save(existing);
    }

    public User updateUserRole(Long id, String newRole) {
        User existing = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        String normalized = newRole.trim().toUpperCase();
        if (!normalized.equals("STUDENT") && !normalized.equals("FACULTY") && !normalized.equals("ADMIN")) {
            throw new IllegalArgumentException("Invalid role: " + newRole);
        }
        existing.setRole(normalized);
        return userRepository.save(existing);
    }

    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }
}