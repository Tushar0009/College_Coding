package com.codetrack.controller;

import com.codetrack.dto.student.*;
import com.codetrack.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/student")
@PreAuthorize("hasRole('STUDENT')")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping("/dashboard")
    public StudentDashboardResponse getDashboard(Authentication authentication) {
        return studentService.getDashboard(authentication.getName());
    }

    @GetMapping("/profile")
    public StudentProfileResponse getProfile(Authentication authentication) {
        return studentService.getProfile(authentication.getName());
    }

    @PutMapping("/profile")
    public StudentProfileResponse updateProfile(
            Authentication authentication,
            @Valid @RequestBody UpdateProfileRequest request) {
        return studentService.updateProfile(authentication.getName(), request);
    }

    @PostMapping("/profile/request-email-change")
    public Map<String, Object> requestEmailChange(
            Authentication authentication,
            @Valid @RequestBody RequestEmailChangeRequest request) {
        return studentService.requestEmailChange(authentication.getName(), request);
    }

    @PostMapping("/profile/confirm-email-change")
    public Map<String, Object> confirmEmailChange(
            Authentication authentication,
            @Valid @RequestBody ConfirmEmailChangeRequest request) {
        return studentService.confirmEmailChange(authentication.getName(), request);
    }
}
