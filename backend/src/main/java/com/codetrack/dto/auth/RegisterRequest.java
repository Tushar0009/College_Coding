package com.codetrack.dto.auth;

import jakarta.validation.constraints.*;

public record RegisterRequest(
        @NotBlank(message = "Full name is required")
        @Size(max = 120)
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        @Size(max = 150)
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
        String password,

        @NotBlank(message = "University roll number is required")
        @Size(max = 50)
        String universityRollNumber,

        @NotBlank(message = "Student ID is required")
        @Size(max = 50)
        String studentId,

        @NotBlank(message = "Department is required")
        @Size(max = 80)
        String department,

        @NotNull(message = "Semester is required")
        @Min(value = 1, message = "Semester must be at least 1")
        @Max(value = 12, message = "Semester cannot exceed 12")
        Integer semester,

        @NotBlank(message = "Section is required")
        @Size(max = 20)
        String section,

        @NotBlank(message = "Academic year is required")
        @Size(max = 25)
        String academicYear
) {}
