package com.codetrack.dto.problem;

import com.codetrack.model.Difficulty;

import java.time.LocalDateTime;
import java.util.List;

public record AdminProblemDetailResponse(
        Long id,
        String title,
        String description,
        Difficulty difficulty,
        String topic,
        String inputFormat,
        String outputFormat,
        String constraints,
        String sampleInput,
        String sampleOutput,
        String explanation,
        Double timeLimitSeconds,
        Integer memoryLimitKb,
        boolean active,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        List<TestCaseDto> testCases
) {}
