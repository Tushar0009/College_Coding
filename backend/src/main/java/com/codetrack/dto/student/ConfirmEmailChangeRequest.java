package com.codetrack.dto.student;

import jakarta.validation.constraints.NotBlank;

public record ConfirmEmailChangeRequest(
        @NotBlank(message = "Verification code is required")
        String code
) {}
