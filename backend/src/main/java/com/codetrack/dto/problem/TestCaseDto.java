package com.codetrack.dto.problem;

import jakarta.validation.constraints.NotBlank;

public record TestCaseDto(
        Long id,
        @NotBlank(message = "Test case input is required")
        String input,
        @NotBlank(message = "Expected output is required")
        String expectedOutput,
        boolean sample,
        Integer orderIndex
) {}
