package com.codetrack.dto.student;

import com.codetrack.dto.compiler.SubmissionResponse;

import java.time.LocalDateTime;
import java.util.List;

public record StudentDashboardResponse(
        String fullName,
        String department,
        Integer semester,
        long totalProblems,
        long totalSolved,
        long remainingProblems,
        long totalSubmissions,
        double progressPercentage,
        long easyTotal,
        long easySolved,
        long mediumTotal,
        long mediumSolved,
        long hardTotal,
        long hardSolved,
        List<SolvedProblemItem> recentlySolved,
        List<SubmissionResponse> recentActivity
) {
    public record SolvedProblemItem(
            Long problemId,
            String title,
            String difficulty,
            String topic,
            LocalDateTime solvedAt
    ) {}
}
