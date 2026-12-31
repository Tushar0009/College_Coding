package com.codetrack.controller;

import com.codetrack.dto.admin.*;
import com.codetrack.dto.problem.*;
import com.codetrack.model.Difficulty;
import com.codetrack.service.AdminService;
import com.codetrack.service.ProblemService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final ProblemService problemService;

    public AdminController(AdminService adminService, ProblemService problemService) {
        this.adminService = adminService;
        this.problemService = problemService;
    }

    @GetMapping("/dashboard")
    public AdminDashboardResponse getDashboard() {
        return adminService.getDashboardStats();
    }

    // ---- Student Management ----

    @GetMapping("/students")
    public List<AdminStudentRowResponse> searchStudents(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer semester,
            @RequestParam(required = false) String section) {
        return adminService.searchStudents(query, department, semester, section);
    }

    @GetMapping("/students/{id}")
    public AdminStudentDetailResponse getStudentDetail(@PathVariable Long id) {
        return adminService.getStudentDetail(id);
    }

    // ---- Problem & Test Case Management ----

    @GetMapping("/problems")
    public List<ProblemSummaryResponse> listAllProblems(
            Authentication authentication,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Difficulty difficulty,
            @RequestParam(required = false) String topic) {
        return problemService.getProblemsForUser(
                authentication.getName(), search, difficulty, topic, null, true);
    }

    @GetMapping("/problems/topics")
    public List<String> getAllTopics() {
        return problemService.getTopics(false);
    }

    @GetMapping("/problems/{id}")
    public AdminProblemDetailResponse getProblem(@PathVariable Long id) {
        return problemService.getProblemForAdmin(id);
    }

    @PostMapping("/problems")
    public ResponseEntity<AdminProblemDetailResponse> createProblem(@Valid @RequestBody ProblemRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(problemService.createProblem(request));
    }

    @PutMapping("/problems/{id}")
    public AdminProblemDetailResponse updateProblem(
            @PathVariable Long id,
            @Valid @RequestBody ProblemRequest request) {
        return problemService.updateProblem(id, request);
    }

    @PatchMapping("/problems/{id}/toggle-active")
    public AdminProblemDetailResponse toggleActive(@PathVariable Long id) {
        return problemService.toggleActive(id);
    }

    @DeleteMapping("/problems/{id}")
    public ResponseEntity<Map<String, String>> deleteProblem(@PathVariable Long id) {
        problemService.deleteProblem(id);
        return ResponseEntity.ok(Map.of("message", "Problem deleted successfully"));
    }

    @PostMapping("/problems/{problemId}/test-cases")
    public ResponseEntity<TestCaseDto> addTestCase(
            @PathVariable Long problemId,
            @Valid @RequestBody TestCaseDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(problemService.addTestCase(problemId, dto));
    }

    @PutMapping("/test-cases/{testCaseId}")
    public TestCaseDto updateTestCase(
            @PathVariable Long testCaseId,
            @Valid @RequestBody TestCaseDto dto) {
        return problemService.updateTestCase(testCaseId, dto);
    }

    @DeleteMapping("/test-cases/{testCaseId}")
    public ResponseEntity<Map<String, String>> deleteTestCase(@PathVariable Long testCaseId) {
        problemService.deleteTestCase(testCaseId);
        return ResponseEntity.ok(Map.of("message", "Test case deleted successfully"));
    }
}
