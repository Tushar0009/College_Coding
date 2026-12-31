package com.codetrack.controller;

import com.codetrack.dto.compiler.RunCodeRequest;
import com.codetrack.dto.compiler.RunCodeResponse;
import com.codetrack.service.SubmissionService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/compiler")
@PreAuthorize("hasRole('STUDENT')")
public class CompilerController {

    private final SubmissionService submissionService;

    public CompilerController(SubmissionService submissionService) {
        this.submissionService = submissionService;
    }

    @PostMapping("/run")
    public RunCodeResponse runCode(@Valid @RequestBody RunCodeRequest request) {
        return submissionService.runCode(request);
    }
}
