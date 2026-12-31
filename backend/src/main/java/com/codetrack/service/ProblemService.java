package com.codetrack.service;

import com.codetrack.dto.problem.*;
import com.codetrack.exception.ApiException;
import com.codetrack.model.*;
import com.codetrack.repository.*;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class ProblemService {

    private final ProblemRepository problemRepository;
    private final TestCaseRepository testCaseRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final StudentProblemProgressRepository progressRepository;
    private final SubmissionRepository submissionRepository;

    public ProblemService(
            ProblemRepository problemRepository,
            TestCaseRepository testCaseRepository,
            StudentProfileRepository studentProfileRepository,
            StudentProblemProgressRepository progressRepository,
            SubmissionRepository submissionRepository) {
        this.problemRepository = problemRepository;
        this.testCaseRepository = testCaseRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.progressRepository = progressRepository;
        this.submissionRepository = submissionRepository;
    }

    public List<ProblemSummaryResponse> getProblemsForUser(
            String email,
            String search,
            Difficulty difficulty,
            String topic,
            String statusFilter,
            boolean includeInactive) {

        Specification<Problem> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (!includeInactive) {
                predicates.add(cb.isTrue(root.get("active")));
            }
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.like(cb.lower(root.get("title")), pattern));
            }
            if (difficulty != null) {
                predicates.add(cb.equal(root.get("difficulty"), difficulty));
            }
            if (topic != null && !topic.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("topic")), topic.trim().toLowerCase()));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        List<Problem> problems = problemRepository.findAll(spec, Sort.by(Sort.Direction.ASC, "id"));

        Set<Long> solvedProblemIds = new HashSet<>();
        studentProfileRepository.findByUserEmailIgnoreCase(email).ifPresent(student ->
                progressRepository.findByStudentIdAndSolvedTrueOrderByFirstSolvedAtDesc(student.getId())
                        .forEach(p -> solvedProblemIds.add(p.getProblem().getId()))
        );

        return problems.stream()
                .map(p -> {
                    boolean solved = solvedProblemIds.contains(p.getId());
                    return new ProblemSummaryResponse(
                            p.getId(),
                            p.getTitle(),
                            p.getDifficulty(),
                            p.getTopic(),
                            p.isActive(),
                            solved,
                            p.getTestCases().size()
                    );
                })
                .filter(summary -> {
                    if ("SOLVED".equalsIgnoreCase(statusFilter)) {
                        return summary.solved();
                    }
                    if ("UNSOLVED".equalsIgnoreCase(statusFilter)) {
                        return !summary.solved();
                    }
                    return true;
                })
                .toList();
    }

    public ProblemDetailResponse getProblemForStudent(Long problemId, String email) {
        Problem problem = problemRepository.findById(problemId)
                .filter(Problem::isActive)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Problem not found"));

        boolean solved = studentProfileRepository.findByUserEmailIgnoreCase(email)
                .flatMap(student -> progressRepository.findByStudentIdAndProblemId(student.getId(), problemId))
                .map(StudentProblemProgress::isSolved)
                .orElse(false);

        // Only return sample test cases to students; NEVER expose hidden test cases
        List<TestCaseDto> sampleCases = testCaseRepository.findByProblemIdAndSampleTrueOrderByOrderIndexAscIdAsc(problemId)
                .stream()
                .map(tc -> new TestCaseDto(tc.getId(), tc.getInput(), tc.getExpectedOutput(), tc.isSample(), tc.getOrderIndex()))
                .toList();

        return new ProblemDetailResponse(
                problem.getId(),
                problem.getTitle(),
                problem.getDescription(),
                problem.getDifficulty(),
                problem.getTopic(),
                problem.getInputFormat(),
                problem.getOutputFormat(),
                problem.getConstraints(),
                problem.getSampleInput(),
                problem.getSampleOutput(),
                problem.getExplanation(),
                problem.getTimeLimitSeconds(),
                problem.getMemoryLimitKb(),
                problem.isActive(),
                solved,
                sampleCases
        );
    }

    public AdminProblemDetailResponse getProblemForAdmin(Long problemId) {
        Problem problem = problemRepository.findById(problemId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Problem not found"));

        List<TestCaseDto> allCases = testCaseRepository.findByProblemIdOrderByOrderIndexAscIdAsc(problemId)
                .stream()
                .map(tc -> new TestCaseDto(tc.getId(), tc.getInput(), tc.getExpectedOutput(), tc.isSample(), tc.getOrderIndex()))
                .toList();

        return new AdminProblemDetailResponse(
                problem.getId(),
                problem.getTitle(),
                problem.getDescription(),
                problem.getDifficulty(),
                problem.getTopic(),
                problem.getInputFormat(),
                problem.getOutputFormat(),
                problem.getConstraints(),
                problem.getSampleInput(),
                problem.getSampleOutput(),
                problem.getExplanation(),
                problem.getTimeLimitSeconds(),
                problem.getMemoryLimitKb(),
                problem.isActive(),
                problem.getCreatedAt(),
                problem.getUpdatedAt(),
                allCases
        );
    }

    @Transactional
    public AdminProblemDetailResponse createProblem(ProblemRequest request) {
        Problem problem = new Problem();
        applyProblemFields(problem, request);
        problem = problemRepository.save(problem);

        if (request.testCases() != null && !request.testCases().isEmpty()) {
            saveTestCasesForProblem(problem, request.testCases());
        } else if (request.sampleInput() != null && !request.sampleInput().isBlank()
                && request.sampleOutput() != null && !request.sampleOutput().isBlank()) {
            TestCase tc = new TestCase();
            tc.setProblem(problem);
            tc.setInput(request.sampleInput());
            tc.setExpectedOutput(request.sampleOutput());
            tc.setSample(true);
            tc.setOrderIndex(1);
            testCaseRepository.save(tc);
        }

        return getProblemForAdmin(problem.getId());
    }

    @Transactional
    public AdminProblemDetailResponse updateProblem(Long problemId, ProblemRequest request) {
        Problem problem = problemRepository.findById(problemId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Problem not found"));

        applyProblemFields(problem, request);
        problem = problemRepository.save(problem);

        if (request.testCases() != null) {
            problem.getTestCases().clear();
            testCaseRepository.deleteByProblemId(problemId);
            testCaseRepository.flush();
            saveTestCasesForProblem(problem, request.testCases());
        }

        return getProblemForAdmin(problem.getId());
    }

    @Transactional
    public AdminProblemDetailResponse toggleActive(Long problemId) {
        Problem problem = problemRepository.findById(problemId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Problem not found"));
        problem.setActive(!problem.isActive());
        problemRepository.save(problem);
        return getProblemForAdmin(problemId);
    }

    @Transactional
    public void deleteProblem(Long problemId) {
        Problem problem = problemRepository.findById(problemId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Problem not found"));
        progressRepository.deleteByProblemId(problemId);
        submissionRepository.deleteByProblemId(problemId);
        problemRepository.delete(problem);
    }

    @Transactional
    public TestCaseDto addTestCase(Long problemId, TestCaseDto dto) {
        Problem problem = problemRepository.findById(problemId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Problem not found"));

        int nextOrder = dto.orderIndex() != null ? dto.orderIndex()
                : testCaseRepository.findByProblemIdOrderByOrderIndexAscIdAsc(problemId).size() + 1;

        TestCase tc = new TestCase();
        tc.setProblem(problem);
        tc.setInput(dto.input());
        tc.setExpectedOutput(dto.expectedOutput());
        tc.setSample(dto.sample());
        tc.setOrderIndex(nextOrder);
        tc = testCaseRepository.save(tc);

        return new TestCaseDto(tc.getId(), tc.getInput(), tc.getExpectedOutput(), tc.isSample(), tc.getOrderIndex());
    }

    @Transactional
    public TestCaseDto updateTestCase(Long testCaseId, TestCaseDto dto) {
        TestCase tc = testCaseRepository.findById(testCaseId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Test case not found"));
        tc.setInput(dto.input());
        tc.setExpectedOutput(dto.expectedOutput());
        tc.setSample(dto.sample());
        if (dto.orderIndex() != null) {
            tc.setOrderIndex(dto.orderIndex());
        }
        tc = testCaseRepository.save(tc);
        return new TestCaseDto(tc.getId(), tc.getInput(), tc.getExpectedOutput(), tc.isSample(), tc.getOrderIndex());
    }

    @Transactional
    public void deleteTestCase(Long testCaseId) {
        TestCase tc = testCaseRepository.findById(testCaseId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Test case not found"));
        testCaseRepository.delete(tc);
    }

    public List<String> getTopics(boolean activeOnly) {
        List<String> topics = activeOnly ? problemRepository.findDistinctActiveTopics() : problemRepository.findDistinctAllTopics();
        return topics.stream().distinct().collect(Collectors.toList());
    }

    private void applyProblemFields(Problem problem, ProblemRequest req) {
        problem.setTitle(req.title().trim());
        problem.setDescription(req.description().trim());
        problem.setDifficulty(req.difficulty());
        problem.setTopic(req.topic().trim());
        problem.setInputFormat(req.inputFormat());
        problem.setOutputFormat(req.outputFormat());
        problem.setConstraints(req.constraints());
        problem.setSampleInput(req.sampleInput());
        problem.setSampleOutput(req.sampleOutput());
        problem.setExplanation(req.explanation());
        problem.setTimeLimitSeconds(req.timeLimitSeconds() != null ? req.timeLimitSeconds() : 2.0);
        problem.setMemoryLimitKb(req.memoryLimitKb() != null ? req.memoryLimitKb() : 128000);
        if (req.active() != null) {
            problem.setActive(req.active());
        }
    }

    private void saveTestCasesForProblem(Problem problem, List<TestCaseDto> dtos) {
        int index = 1;
        for (TestCaseDto dto : dtos) {
            TestCase tc = new TestCase();
            tc.setProblem(problem);
            tc.setInput(dto.input());
            tc.setExpectedOutput(dto.expectedOutput());
            tc.setSample(dto.sample());
            tc.setOrderIndex(dto.orderIndex() != null ? dto.orderIndex() : index);
            testCaseRepository.save(tc);
            index++;
        }
    }
}
