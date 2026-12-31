package com.codetrack.dto.compiler;

public record RunCodeResponse(
        String status,
        String stdout,
        String stderr,
        String compileOutput,
        Double executionTime,
        Integer memoryUsed,
        boolean success
) {}
