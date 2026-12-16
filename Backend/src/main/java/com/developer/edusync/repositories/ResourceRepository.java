package com.developer.edusync.repositories;

import com.developer.edusync.entity.Resource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResourceRepository extends JpaRepository<Resource, Long> {

    @Query("""
        SELECT r FROM Resource r
        WHERE r.deleted = false
          AND (:sourceType IS NULL OR r.sourceType = :sourceType)
          AND (r.visibility = 'GLOBAL' OR r.ownerId = :requesterId)
          AND (:department IS NULL OR LOWER(r.department) = LOWER(:department))
          AND (:semester IS NULL OR LOWER(r.semester) = LOWER(:semester))
          AND (:category IS NULL OR LOWER(r.category) = LOWER(:category))
          AND (:search IS NULL OR LOWER(r.title) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(r.subjectCode) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(r.ownerName) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY r.createdAt DESC
    """)
    List<Resource> searchAccessibleResources(
            @Param("requesterId") Long requesterId,
            @Param("sourceType") String sourceType,
            @Param("department") String department,
            @Param("semester") String semester,
            @Param("category") String category,
            @Param("search") String search
    );

    @Query("""
        SELECT r FROM Resource r
        WHERE r.deleted = false
          AND r.visibility = 'GLOBAL'
          AND (:sourceType IS NULL OR r.sourceType = :sourceType)
          AND (:department IS NULL OR LOWER(r.department) = LOWER(:department))
          AND (:semester IS NULL OR LOWER(r.semester) = LOWER(:semester))
          AND (:category IS NULL OR LOWER(r.category) = LOWER(:category))
          AND (:search IS NULL OR LOWER(r.title) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(r.subjectCode) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(r.ownerName) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY r.createdAt DESC
    """)
    List<Resource> searchGlobalResources(
            @Param("sourceType") String sourceType,
            @Param("department") String department,
            @Param("semester") String semester,
            @Param("category") String category,
            @Param("search") String search
    );

    List<Resource> findByOwnerIdAndSourceTypeAndDeletedFalseOrderByCreatedAtDesc(
            Long ownerId, String sourceType);

    List<Resource> findByOwnerIdAndDeletedFalseOrderByCreatedAtDesc(Long ownerId);

    List<Resource> findBySourceTypeAndVerificationStatusAndDeletedFalseOrderByCreatedAtDesc(
            String sourceType, String verificationStatus);

    List<Resource> findByDeletedFalseOrderByCreatedAtDesc();

    @Modifying
    @Query("UPDATE Resource r SET r.downloadCount = r.downloadCount + 1 WHERE r.id = :id")
    void incrementDownloadCount(@Param("id") Long id);

    @Query("SELECT COALESCE(SUM(r.fileSize), 0) FROM Resource r WHERE r.deleted = false")
    Long getTotalLogicalStorageBytes();

    @Query("SELECT COALESCE(SUM(r.downloadCount), 0) FROM Resource r WHERE r.deleted = false")
    Long getTotalDownloads();
}