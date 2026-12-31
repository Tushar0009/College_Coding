package com.codetrack.dto.auth;

import com.codetrack.model.Role;

public record AuthResponse(
        String token,
        Long userId,
        String email,
        Role role,
        String fullName,
        String universityRollNumber,
        String studentId,
        String department,
        Integer semester,
        String section
) {}
