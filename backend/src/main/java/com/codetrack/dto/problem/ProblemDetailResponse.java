package com.codetrack.dto.problem;

import com.codetrack.model.Difficulty;

import java.util.List;

public record ProblemDetailResponse(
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
        boolean solved,
        List<TestCaseDto> sampleTestCases
) {}
