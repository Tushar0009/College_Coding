package com.codetrack.dto.student;

public record LeaderboardEntryResponse(
        int rank,
        Long studentId,
        String fullName,
        String universityRollNumber,
        String department,
        Integer semester,
        String section,
        long problemsSolved,
        long totalSubmissions
) {}
