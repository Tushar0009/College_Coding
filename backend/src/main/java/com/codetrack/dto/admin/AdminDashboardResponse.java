package com.codetrack.dto.admin;

import java.util.List;
import java.util.Map;

public record AdminDashboardResponse(
        long totalStudents,
        long totalProblems,
        long activeProblems,
        long totalUniqueSolves,
        long totalSubmissions,
        long totalActiveStudents,
        Map<String, Long> submissionsByStatus,
        Map<String, Long> problemsByDifficulty,
        List<TopStudentItem> topStudents
) {
    public record TopStudentItem(
            Long studentId,
            String fullName,
            String universityRollNumber,
            String department,
            long problemsSolved,
            long totalSubmissions
    ) {}
}
