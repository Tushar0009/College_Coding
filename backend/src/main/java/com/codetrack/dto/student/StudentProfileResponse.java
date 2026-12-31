package com.codetrack.dto.student;

import java.time.LocalDateTime;

public record StudentProfileResponse(
        Long id,
        String fullName,
        String email,
        String universityRollNumber,
        String studentId,
        String department,
        Integer semester,
        String section,
        String academicYear,
        String profilePictureUrl,
        LocalDateTime registeredAt,
        String pendingEmail,
        long totalSolved,
        long easySolved,
        long mediumSolved,
        long hardSolved,
        long totalSubmissions,
        long acceptedSubmissions
) {}
