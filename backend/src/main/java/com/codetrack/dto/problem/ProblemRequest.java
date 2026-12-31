package com.codetrack.dto.problem;

import com.codetrack.model.Difficulty;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record ProblemRequest(
        @NotBlank(message = "Problem title is required")
        String title,

        @NotBlank(message = "Problem description is required")
        String description,

        @NotNull(message = "Difficulty is required")
        Difficulty difficulty,

        @NotBlank(message = "Topic is required")
        String topic,

        String inputFormat,
        String outputFormat,
        String constraints,
        String sampleInput,
        String sampleOutput,
        String explanation,

        @DecimalMin(value = "0.5", message = "Time limit must be at least 0.5 seconds")
        Double timeLimitSeconds,

        @Min(value = 16000, message = "Memory limit must be at least 16000 KB")
        Integer memoryLimitKb,

        Boolean active,

        @Valid
        List<TestCaseDto> testCases
) {}
