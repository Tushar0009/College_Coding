package com.codetrack.controller;

import com.codetrack.dto.compiler.SubmissionResponse;
import com.codetrack.dto.compiler.SubmitSolutionRequest;
import com.codetrack.service.SubmissionService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/submissions")
@PreAuthorize("hasRole('STUDENT')")
public class SubmissionController {

    private final SubmissionService submissionService;

    public SubmissionController(SubmissionService submissionService) {
        this.submissionService = submissionService;
    }

    @PostMapping("/submit")
    public SubmissionResponse submitSolution(
            Authentication authentication,
            @Valid @RequestBody SubmitSolutionRequest request) {
        return submissionService.submitSolution(authentication.getName(), request);
    }

    @GetMapping
    public List<SubmissionResponse> getMySubmissions(
            Authentication authentication,
            @RequestParam(required = false) Long problemId) {
        return submissionService.getStudentSubmissions(authentication.getName(), problemId);
    }
}
