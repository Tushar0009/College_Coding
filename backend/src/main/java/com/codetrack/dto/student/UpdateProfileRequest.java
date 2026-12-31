package com.codetrack.dto.student;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank(message = "Full name is required")
        @Size(max = 120)
        String fullName,

        @Size(max = 80)
        String department,

        @Min(1)
        @Max(12)
        Integer semester,

        @Size(max = 20)
        String section,

        String profilePictureUrl
) {}
