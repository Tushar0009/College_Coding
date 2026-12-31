package com.codetrack.controller;

import com.codetrack.dto.problem.ProblemDetailResponse;
import com.codetrack.dto.problem.ProblemSummaryResponse;
import com.codetrack.model.Difficulty;
import com.codetrack.service.ProblemService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/problems")
public class ProblemController {

    private final ProblemService problemService;

    public ProblemController(ProblemService problemService) {
        this.problemService = problemService;
    }

    @GetMapping
    public List<ProblemSummaryResponse> listProblems(
            Authentication authentication,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Difficulty difficulty,
            @RequestParam(required = false) String topic,
            @RequestParam(required = false) String status) {
        return problemService.getProblemsForUser(
                authentication.getName(), search, difficulty, topic, status, false);
    }

    @GetMapping("/{id}")
    public ProblemDetailResponse getProblem(@PathVariable Long id, Authentication authentication) {
        return problemService.getProblemForStudent(id, authentication.getName());
    }

    @GetMapping("/topics")
    public List<String> getTopics() {
        return problemService.getTopics(true);
    }
}
