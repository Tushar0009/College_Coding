package com.codetrack.dto.problem;

import com.codetrack.model.Difficulty;

public record ProblemSummaryResponse(
        Long id,
        String title,
        Difficulty difficulty,
        String topic,
        boolean active,
        boolean solved,
        int testCaseCount
) {}
