package com.codetrack.dto.compiler;

import com.codetrack.model.ProgrammingLanguage;
import com.codetrack.model.SubmissionStatus;

import java.time.LocalDateTime;

public record SubmissionResponse(
        Long id,
        Long problemId,
        String problemTitle,
        ProgrammingLanguage language,
        SubmissionStatus status,
        String statusLabel,
        Double executionTime,
        Integer memoryUsed,
        Integer passedTestCases,
        Integer totalTestCases,
        String errorMessage,
        String sourceCode,
        LocalDateTime submittedAt
) {}
