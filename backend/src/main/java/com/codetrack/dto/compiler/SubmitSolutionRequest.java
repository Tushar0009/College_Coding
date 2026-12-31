package com.codetrack.dto.compiler;

import com.codetrack.model.ProgrammingLanguage;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record SubmitSolutionRequest(
        @NotNull(message = "Problem ID is required")
        Long problemId,

        @NotNull(message = "Programming language is required")
        ProgrammingLanguage language,

        @NotBlank(message = "Source code cannot be empty")
        String sourceCode
) {}
