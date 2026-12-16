package com.developer.edusync.controllers;

import com.developer.edusync.repositories.ResourceRepository;
import com.developer.edusync.repositories.UserRepository;
import com.developer.edusync.services.ResourceService;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {

    private final ResourceService resourceService;
    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;

    public ResourceController(
            ResourceService resourceService,
            ResourceRepository resourceRepository,
            UserRepository userRepository) {
        this.resourceService = resourceService;
        this.resourceRepository = resourceRepository;
        this.userRepository = userRepository;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<com.developer.edusync.entity.Resource> uploadResource(
            Authentication authentication,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "title", required = false) String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "sourceType", required = false) String sourceType,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "department", required = false) String department,
            @RequestParam(value = "semester", required = false) String semester,
            @RequestParam(value = "subjectCode", required = false) String subjectCode,
            @RequestParam(value = "visibility", required = false) String visibility,
            @RequestParam(value = "issuer", required = false) String issuer,
            @RequestParam(value = "credentialId", required = false) String credentialId) {

        com.developer.edusync.entity.Resource saved = resourceService.uploadResource(
                file,
                authentication.getName(),
                title,
                description,
                sourceType,
                category,
                department,
                semester,
                subjectCode,
                visibility,
                issuer,
                credentialId
        );
        return ResponseEntity.ok(saved);
    }

    @GetMapping
    public List<com.developer.edusync.entity.Resource> getAccessibleResources(
            Authentication authentication,
            @RequestParam(value = "sourceType", required = false) String sourceType,
            @RequestParam(value = "department", required = false) String department,
            @RequestParam(value = "semester", required = false) String semester,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "search", required = false) String search) {

        return resourceService.listAccessibleResources(
                authentication.getName(),
                sourceType,
                department,
                semester,
                category,
                search
        );
    }

    @GetMapping("/mine")
    public List<com.developer.edusync.entity.Resource> getMyResources(
            Authentication authentication,
            @RequestParam(value = "sourceType", required = false) String sourceType) {

        return resourceService.listMyResources(authentication.getName(), sourceType);
    }

    @GetMapping("/certificates/pending")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public List<com.developer.edusync.entity.Resource> getPendingCertificates() {
        return resourceService.listPendingCertificates();
    }

    @PatchMapping("/{id}/verify")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public com.developer.edusync.entity.Resource verifyCertificate(
            @PathVariable Long id,
            @RequestParam("status") String status) {
        return resourceService.verifyCertificate(id, status);
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> downloadResource(
            @PathVariable Long id,
            Authentication authentication) {

        ResourceService.DownloadedFile downloaded =
                resourceService.loadFileForAccess(id, authentication.getName(), true);

        ContentDisposition disposition = ContentDisposition.attachment()
                .filename(downloaded.metadata().getOriginalFileName(), StandardCharsets.UTF_8)
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .contentType(MediaType.parseMediaType(downloaded.metadata().getContentType()))
                .contentLength(downloaded.metadata().getFileSize())
                .body(downloaded.resource());
    }

    @GetMapping("/{id}/preview")
    public ResponseEntity<Resource> previewResource(
            @PathVariable Long id,
            Authentication authentication) {

        ResourceService.DownloadedFile preview =
                resourceService.loadFileForAccess(id, authentication.getName(), false);

        ContentDisposition disposition = ContentDisposition.inline()
                .filename(preview.metadata().getOriginalFileName(), StandardCharsets.UTF_8)
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .contentType(MediaType.parseMediaType(preview.metadata().getContentType()))
                .contentLength(preview.metadata().getFileSize())
                .body(preview.resource());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteResource(
            @PathVariable Long id,
            Authentication authentication) {
        resourceService.deleteResource(id, authentication.getName());
        return ResponseEntity.ok("Resource deleted successfully");
    }

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> getPlatformStats() {
        return Map.of(
                "totalUsers", userRepository.count(),
                "totalResources", resourceRepository.findByDeletedFalseOrderByCreatedAtDesc().size(),
                "totalStorageBytes", resourceRepository.getTotalLogicalStorageBytes(),
                "totalDownloads", resourceRepository.getTotalDownloads()
        );
    }
}