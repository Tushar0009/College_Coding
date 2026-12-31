package com.codetrack.model;

public enum SubmissionStatus {
    ACCEPTED("Accepted"),
    WRONG_ANSWER("Wrong Answer"),
    COMPILATION_ERROR("Compilation Error"),
    RUNTIME_ERROR("Runtime Error"),
    TIME_LIMIT_EXCEEDED("Time Limit Exceeded"),
    PENDING("Pending");

    private final String label;

    SubmissionStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
