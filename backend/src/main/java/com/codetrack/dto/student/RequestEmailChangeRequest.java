package com.codetrack.dto.student;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record RequestEmailChangeRequest(
        @NotBlank(message = "New email is required")
        @Email(message = "Invalid email format")
        String newEmail,

        @NotBlank(message = "Current password is required")
        String currentPassword
) {}
