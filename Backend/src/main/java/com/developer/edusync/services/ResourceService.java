package com.developer.edusync.services;

import com.developer.edusync.entity.User;
import com.developer.edusync.repositories.ResourceRepository;
import com.developer.edusync.repositories.UserRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Set;

@Service
public class ResourceService {

    private static final Path ROOT_STORAGE = Paths.get("uploads/resources").toAbsolutePath().normalize();

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            "pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx", "txt", "md", "png", "jpg", "jpeg", "webp", "zip"
    );

    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;

    public ResourceService(ResourceRepository resourceRepository, UserRepository userRepository) {
        this.resourceRepository = resourceRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    @CacheEvict(value = {"resourcesList", "userResources"}, allEntries = true)
    public com.developer.edusync.entity.Resource uploadResource(
            MultipartFile file,
            String requesterEmail,
            String title,
            String description,
            String sourceType,
            String category,
            String department,
            String semester,
            String subjectCode,
            String visibility,
            String issuer,
            String credentialId) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded file cannot be empty");
        }

        User owner = userRepository.findByEmailIgnoreCase(requesterEmail.trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Authenticated user not found"));

        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "document.pdf";
        String extension = extractSafeExtension(originalName);
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException("Unsupported file type: ." + extension);
        }

        boolean isFaculty = "FACULTY".equalsIgnoreCase(owner.getRole());
        String requestedSource = (sourceType != null && !sourceType.isBlank())
                ? sourceType.trim().toUpperCase()
                : (isFaculty ? "FACULTY" : "STUDENT");

        if (!isFaculty && "FACULTY".equals(requestedSource)) {
            throw new SecurityException("Only faculty members can publish official faculty resources");
        }

        String normalizedSource = isFaculty ? "FACULTY" : requestedSource;
        // Strictly enforce: FACULTY uploads are GLOBAL; STUDENT uploads are PRIVATE
        String normalizedVisibility = isFaculty ? "GLOBAL" : "PRIVATE";

        try {
            Files.createDirectories(ROOT_STORAGE);

            String safeOriginalName = originalName.replaceAll("[^a-zA-Z0-9._-]", "_");
            String storedFileName = owner.getId() + "_" + System.currentTimeMillis() + "_" + safeOriginalName;
            Path targetPath = ROOT_STORAGE.resolve(storedFileName).normalize();

            if (!targetPath.startsWith(ROOT_STORAGE)) {
                throw new SecurityException("Invalid storage path");
            }

            try (InputStream in = file.getInputStream()) {
                Files.copy(in, targetPath, StandardCopyOption.REPLACE_EXISTING);
            }

            com.developer.edusync.entity.Resource resource = new com.developer.edusync.entity.Resource();
            resource.setTitle((title != null && !title.isBlank()) ? title.trim() : originalName);
            resource.setDescription(description != null ? description.trim() : null);
            resource.setSourceType(normalizedSource);
            resource.setCategory((category != null && !category.isBlank()) ? category.trim() : "Study Material");
            resource.setDepartment(blankToNull(department != null ? department : owner.getDepartment()));
            resource.setSemester(blankToNull(semester));
            resource.setSubjectCode(blankToNull(subjectCode));
            resource.setVisibility(normalizedVisibility);
            resource.setVerificationStatus("APPROVED");
            resource.setIssuer(blankToNull(issuer));
            resource.setCredentialId(blankToNull(credentialId));

            resource.setOriginalFileName(originalName);
            resource.setContentType(file.getContentType() != null ? file.getContentType() : "application/octet-stream");
            resource.setFileSize(file.getSize());
            resource.setStoredFileName(storedFileName);

            resource.setOwnerId(owner.getId());
            resource.setOwnerName(owner.getName());
            resource.setOwnerRole(owner.getRole());

            return resourceRepository.save(resource);

        } catch (IOException e) {
            throw new RuntimeException("Failed to store file: " + e.getMessage(), e);
        }
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "resourcesList", key = "#requesterEmail + ':' + #sourceType + ':' + #department + ':' + #semester + ':' + #category + ':' + #search")
    public List<com.developer.edusync.entity.Resource> listAccessibleResources(
            String requesterEmail,
            String sourceType,
            String department,
            String semester,
            String category,
            String search) {

        User requester = userRepository.findByEmailIgnoreCase(requesterEmail.trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if ("FACULTY".equalsIgnoreCase(requester.getRole())) {
            return resourceRepository.searchGlobalResources(
                    blankToNull(sourceType),
                    blankToNull(department),
                    blankToNull(semester),
                    blankToNull(category),
                    blankToNull(search)
            );
        }

        return resourceRepository.searchAccessibleResources(
                requester.getId(),
                blankToNull(sourceType),
                blankToNull(department),
                blankToNull(semester),
                blankToNull(category),
                blankToNull(search)
        );
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "userResources", key = "#requesterEmail + ':' + #sourceType")
    public List<com.developer.edusync.entity.Resource> listMyResources(String requesterEmail, String sourceType) {
        User requester = userRepository.findByEmailIgnoreCase(requesterEmail.trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (sourceType != null && !sourceType.isBlank()) {
            return resourceRepository.findByOwnerIdAndSourceTypeAndDeletedFalseOrderByCreatedAtDesc(
                    requester.getId(), sourceType.trim().toUpperCase());
        }
        return resourceRepository.findByOwnerIdAndDeletedFalseOrderByCreatedAtDesc(requester.getId());
    }

    @Transactional(readOnly = true)
    public List<com.developer.edusync.entity.Resource> listPendingCertificates() {
        throw new SecurityException("Sharing or submitting student files to faculty is disabled");
    }

    @Transactional
    @CacheEvict(value = {"resourcesList", "userResources"}, allEntries = true)
    public com.developer.edusync.entity.Resource verifyCertificate(Long resourceId, String status) {
        throw new SecurityException("Sharing or submitting student files to faculty is disabled");
    }

    @Transactional
    public DownloadedFile loadFileForAccess(Long resourceId, String requesterEmail, boolean countAsDownload) {
        com.developer.edusync.entity.Resource meta = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new IllegalArgumentException("Resource not found"));

        if (meta.isDeleted()) {
            throw new IllegalArgumentException("This resource has been removed");
        }

        User requester = userRepository.findByEmailIgnoreCase(requesterEmail.trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        boolean isOwner = meta.getOwnerId().equals(requester.getId());
        boolean isGlobal = "GLOBAL".equalsIgnoreCase(meta.getVisibility());

        if (!isGlobal && !isOwner) {
            throw new SecurityException("Access denied: This resource is private to its uploader");
        }

        try {
            Path filePath = ROOT_STORAGE.resolve(meta.getStoredFileName()).normalize();
            if (!filePath.startsWith(ROOT_STORAGE) || !Files.exists(filePath)) {
                throw new IllegalArgumentException("Physical file missing on server");
            }

            if (countAsDownload) {
                resourceRepository.incrementDownloadCount(resourceId);
            }

            Resource fileResource = new UrlResource(filePath.toUri());
            return new DownloadedFile(fileResource, meta);
        } catch (MalformedURLException e) {
            throw new RuntimeException("Invalid file URI", e);
        }
    }

    @Transactional
    @CacheEvict(value = {"resourcesList", "userResources"}, allEntries = true)
    public void deleteResource(Long resourceId, String requesterEmail) {
        com.developer.edusync.entity.Resource meta = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new IllegalArgumentException("Resource not found"));

        User requester = userRepository.findByEmailIgnoreCase(requesterEmail.trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        boolean isOwner = meta.getOwnerId().equals(requester.getId());
        boolean isAdmin = requester.getRole().equals("ADMIN");

        if (!isOwner && !isAdmin) {
            throw new SecurityException("Only the uploader or an Admin can delete this resource");
        }

        meta.setDeleted(true);
        resourceRepository.save(meta);

        try {
            Path filePath = ROOT_STORAGE.resolve(meta.getStoredFileName()).normalize();
            if (filePath.startsWith(ROOT_STORAGE)) {
                Files.deleteIfExists(filePath);
            }
        } catch (IOException ignored) {
        }
    }

    private String extractSafeExtension(String fileName) {
        int lastDot = fileName.lastIndexOf('.');
        if (lastDot == -1 || lastDot == fileName.length() - 1) {
            return "bin";
        }
        return fileName.substring(lastDot + 1).toLowerCase().replaceAll("[^a-z0-9]", "");
    }

    private String blankToNull(String val) {
        return (val == null || val.isBlank()) ? null : val.trim();
    }

    public record DownloadedFile(Resource resource, com.developer.edusync.entity.Resource metadata) {
    }
}