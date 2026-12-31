package com.codetrack.dto.admin;

public record AdminStudentRowResponse(
        Long id,
        String fullName,
        String studentId,
        String universityRollNumber,
        String email,
        String department,
        Integer semester,
        String section,
        String academicYear,
        long problemsSolved,
        long totalSubmissions,
        boolean active
) {}
