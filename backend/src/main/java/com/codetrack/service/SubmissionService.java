package com.codetrack.service;

import com.codetrack.dto.compiler.*;
import com.codetrack.exception.ApiException;
import com.codetrack.model.*;
import com.codetrack.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class SubmissionService {

    private final Judge0Service judge0Service;
    private final ProblemRepository problemRepository;
    private final TestCaseRepository testCaseRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final SubmissionRepository submissionRepository;
    private final StudentProblemProgressRepository progressRepository;

    public SubmissionService(
            Judge0Service judge0Service,
            ProblemRepository problemRepository,
            TestCaseRepository testCaseRepository,
            StudentProfileRepository studentProfileRepository,
            SubmissionRepository submissionRepository,
            StudentProblemProgressRepository progressRepository) {
        this.judge0Service = judge0Service;
        this.problemRepository = problemRepository;
        this.testCaseRepository = testCaseRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.submissionRepository = submissionRepository;
        this.progressRepository = progressRepository;
    }

    public RunCodeResponse runCode(RunCodeRequest request) {
        Double timeLimit = 2.0;
        Integer memoryLimit = 128000;
        if (request.problemId() != null) {
            Problem problem = problemRepository.findById(request.problemId())
                    .filter(Problem::isActive)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Problem not found"));
            timeLimit = problem.getTimeLimitSeconds();
            memoryLimit = problem.getMemoryLimitKb();
        }

        Judge0Service.ExecutionResult result = judge0Service.execute(
                request.language(),
                request.sourceCode(),
                request.customInput(),
                timeLimit,
                memoryLimit
        );

        boolean success = result.statusId() == 3;
        return new RunCodeResponse(
                result.statusDescription(),
                result.stdout(),
                result.stderr(),
                result.compileOutput(),
                result.executionTime(),
                result.memoryUsed(),
                success
        );
    }

    @Transactional
    public SubmissionResponse submitSolution(String studentEmail, SubmitSolutionRequest request) {
        StudentProfile student = studentProfileRepository.findByUserEmailIgnoreCase(studentEmail)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found"));

        Problem problem = problemRepository.findById(request.problemId())
                .filter(Problem::isActive)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Problem not found or inactive"));

        List<TestCase> testCases = testCaseRepository.findByProblemIdOrderByOrderIndexAscIdAsc(problem.getId());
        if (testCases.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No test cases configured for this problem yet");
        }

        SubmissionStatus finalStatus = SubmissionStatus.ACCEPTED;
        int passedCount = 0;
        double maxExecutionTime = 0.0;
        int maxMemoryUsed = 0;
        String errorMessage = null;

        for (int i = 0; i < testCases.size(); i++) {
            TestCase tc = testCases.get(i);
            Judge0Service.ExecutionResult res = judge0Service.execute(
                    request.language(),
                    request.sourceCode(),
                    tc.getInput(),
                    problem.getTimeLimitSeconds(),
                    problem.getMemoryLimitKb()
            );

            if (res.executionTime() != null) {
                maxExecutionTime = Math.max(maxExecutionTime, res.executionTime());
            }
            if (res.memoryUsed() != null) {
                maxMemoryUsed = Math.max(maxMemoryUsed, res.memoryUsed());
            }

            if (res.mappedStatus() == SubmissionStatus.COMPILATION_ERROR) {
                finalStatus = SubmissionStatus.COMPILATION_ERROR;
                errorMessage = !res.compileOutput().isBlank() ? res.compileOutput() : "Compilation failed";
                break;
            }
            if (res.mappedStatus() == SubmissionStatus.TIME_LIMIT_EXCEEDED) {
                finalStatus = SubmissionStatus.TIME_LIMIT_EXCEEDED;
                errorMessage = "Time limit exceeded on test case #" + (i + 1);
                break;
            }
            if (res.mappedStatus() == SubmissionStatus.RUNTIME_ERROR) {
                finalStatus = SubmissionStatus.RUNTIME_ERROR;
                String detail = !res.stderr().isBlank() ? res.stderr() : res.message();
                errorMessage = "Runtime error on test case #" + (i + 1)
                        + (detail != null && !detail.isBlank() ? ":\n" + detail : "");
                break;
            }

            String actual = normalizeOutput(res.stdout());
            String expected = normalizeOutput(tc.getExpectedOutput());

            if (!actual.equals(expected)) {
                finalStatus = SubmissionStatus.WRONG_ANSWER;
                // Do not leak hidden test case input/expected output to students
                if (tc.isSample()) {
                    errorMessage = "Wrong answer on sample test case #" + (i + 1)
                            + ".\nExpected:\n" + expected + "\nActual:\n" + actual;
                } else {
                    errorMessage = "Wrong answer on hidden test case #" + (i + 1);
                }
                break;
            }

            passedCount++;
        }

        Submission submission = new Submission();
        submission.setStudent(student);
        submission.setProblem(problem);
        submission.setSourceCode(request.sourceCode());
        submission.setLanguage(request.language());
        submission.setLanguageId(judge0Service.getLanguageId(request.language()));
        submission.setStatus(finalStatus);
        submission.setExecutionTime(maxExecutionTime);
        submission.setMemoryUsed(maxMemoryUsed > 0 ? maxMemoryUsed : null);
        submission.setPassedTestCases(passedCount);
        submission.setTotalTestCases(testCases.size());
        submission.setErrorMessage(errorMessage);
        submission = submissionRepository.save(submission);

        // Update unique progress record without duplicating solved count
        StudentProblemProgress progress = progressRepository
                .findByStudentIdAndProblemId(student.getId(), problem.getId())
                .orElseGet(() -> {
                    StudentProblemProgress p = new StudentProblemProgress();
                    p.setStudent(student);
                    p.setProblem(problem);
                    p.setSolved(false);
                    p.setTotalAttempts(0);
                    return p;
                });

        progress.setTotalAttempts(progress.getTotalAttempts() + 1);
        progress.setLastAttemptedAt(LocalDateTime.now());
        if (finalStatus == SubmissionStatus.ACCEPTED && !progress.isSolved()) {
            progress.setSolved(true);
            progress.setFirstSolvedAt(LocalDateTime.now());
        }
        progressRepository.save(progress);

        return toResponse(submission);
    }

    public List<SubmissionResponse> getStudentSubmissions(String studentEmail, Long problemId) {
        StudentProfile student = studentProfileRepository.findByUserEmailIgnoreCase(studentEmail)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found"));

        List<Submission> list = problemId != null
                ? submissionRepository.findByStudentIdAndProblemIdOrderBySubmittedAtDesc(student.getId(), problemId)
                : submissionRepository.findByStudentIdOrderBySubmittedAtDesc(student.getId());

        return list.stream().map(this::toResponse).toList();
    }

    public SubmissionResponse toResponse(Submission s) {
        return new SubmissionResponse(
                s.getId(),
                s.getProblem().getId(),
                s.getProblem().getTitle(),
                s.getLanguage(),
                s.getStatus(),
                s.getStatus().getLabel(),
                s.getExecutionTime(),
                s.getMemoryUsed(),
                s.getPassedTestCases(),
                s.getTotalTestCases(),
                s.getErrorMessage(),
                s.getSourceCode(),
                s.getSubmittedAt()
        );
    }

    private String normalizeOutput(String output) {
        if (output == null) {
            return "";
        }
        String unified = output.replace("\r\n", "\n").replace("\r", "\n");
        String trimmedLines = Arrays.stream(unified.split("\n", -1))
                .map(line -> line.replaceAll("\\s+$", ""))
                .collect(Collectors.joining("\n"));
        return trimmedLines.replaceAll("\\n+$", "");
    }
}
