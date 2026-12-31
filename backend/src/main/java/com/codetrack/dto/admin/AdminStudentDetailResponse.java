package com.codetrack.dto.admin;

import com.codetrack.dto.compiler.SubmissionResponse;
import com.codetrack.dto.problem.ProblemSummaryResponse;

import java.time.LocalDateTime;
import java.util.List;

public record AdminStudentDetailResponse(
        Long id,
        String fullName,
        String studentId,
        String universityRollNumber,
        String email,
        String department,
        Integer semester,
        String section,
        String academicYear,
        String profilePictureUrl,
        LocalDateTime registeredAt,
        long totalProblemsSolved,
        long easySolved,
        long mediumSolved,
        long hardSolved,
        long totalSubmissions,
        long acceptedSubmissions,
        long failedSubmissions,
        List<SubmissionResponse> recentSubmissions,
        List<ProblemSummaryResponse> solvedProblems,
        List<ProblemSummaryResponse> unsolvedProblems
) {}
