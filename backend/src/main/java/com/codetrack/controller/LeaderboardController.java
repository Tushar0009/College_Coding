package com.codetrack.controller;

import com.codetrack.dto.student.LeaderboardEntryResponse;
import com.codetrack.service.LeaderboardService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/leaderboard")
public class LeaderboardController {

    private final LeaderboardService leaderboardService;

    public LeaderboardController(LeaderboardService leaderboardService) {
        this.leaderboardService = leaderboardService;
    }

    @GetMapping
    public List<LeaderboardEntryResponse> getLeaderboard(
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer semester) {
        return leaderboardService.getLeaderboard(department, semester);
    }

    @GetMapping("/filters")
    public Map<String, Object> getFilters() {
        return leaderboardService.getFilterOptions();
    }
}
