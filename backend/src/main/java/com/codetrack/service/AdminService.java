package com.codetrack.service;

import com.codetrack.dto.admin.*;
import com.codetrack.dto.compiler.SubmissionResponse;
import com.codetrack.dto.problem.ProblemSummaryResponse;
import com.codetrack.exception.ApiException;
import com.codetrack.model.*;
import com.codetrack.repository.*;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class AdminService {

    private final StudentProfileRepository studentProfileRepository;
    private final ProblemRepository problemRepository;
    private final SubmissionRepository submissionRepository;
    private final StudentProblemProgressRepository progressRepository;
    private final SubmissionService submissionService;

    public AdminService(
            StudentProfileRepository studentProfileRepository,
            ProblemRepository problemRepository,
            SubmissionRepository submissionRepository,
            StudentProblemProgressRepository progressRepository,
            SubmissionService submissionService) {
        this.studentProfileRepository = studentProfileRepository;
        this.problemRepository = problemRepository;
        this.submissionRepository = submissionRepository;
        this.progressRepository = progressRepository;
        this.submissionService = submissionService;
    }

    public AdminDashboardResponse getDashboardStats() {
        long totalStudents = studentProfileRepository.count();
        long totalProblems = problemRepository.count();
        long activeProblems = problemRepository.countByActiveTrue();
        long totalUniqueSolves = progressRepository.countBySolvedTrue();
        long totalSubmissions = submissionRepository.count();
        long totalActiveStudents = submissionRepository.countDistinctActiveStudents();

        Map<String, Long> submissionsByStatus = new LinkedHashMap<>();
        for (SubmissionStatus status : SubmissionStatus.values()) {
            submissionsByStatus.put(status.getLabel(), submissionRepository.countByStatus(status));
        }

        Map<String, Long> problemsByDifficulty = new LinkedHashMap<>();
        for (Difficulty diff : Difficulty.values()) {
            problemsByDifficulty.put(diff.name(), problemRepository.countByActiveTrueAndDifficulty(diff));
        }

        Map<Long, Long> solvedMap = toCountMap(progressRepository.countSolvedGroupedByStudent());
        Map<Long, Long> subMap = toCountMap(submissionRepository.countSubmissionsGroupedByStudent());

        List<AdminDashboardResponse.TopStudentItem> topStudents = studentProfileRepository.findAll().stream()
                .sorted(Comparator
                        .comparingLong((StudentProfile s) -> solvedMap.getOrDefault(s.getId(), 0L)).reversed()
                        .thenComparing(StudentProfile::getFullName, String.CASE_INSENSITIVE_ORDER))
                .limit(5)
                .map(s -> new AdminDashboardResponse.TopStudentItem(
                        s.getId(),
                        s.getFullName(),
                        s.getUniversityRollNumber(),
                        s.getDepartment(),
                        solvedMap.getOrDefault(s.getId(), 0L),
                        subMap.getOrDefault(s.getId(), 0L)
                ))
                .toList();

        return new AdminDashboardResponse(
                totalStudents,
                totalProblems,
                activeProblems,
                totalUniqueSolves,
                totalSubmissions,
                totalActiveStudents,
                submissionsByStatus,
                problemsByDifficulty,
                topStudents
        );
    }

    public List<AdminStudentRowResponse> searchStudents(
            String queryText,
            String department,
            Integer semester,
            String section) {

        Specification<StudentProfile> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (queryText != null && !queryText.isBlank()) {
                String pattern = "%" + queryText.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("fullName")), pattern),
                        cb.like(cb.lower(root.get("studentId")), pattern),
                        cb.like(cb.lower(root.get("universityRollNumber")), pattern)
                ));
            }
            if (department != null && !department.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("department")), department.trim().toLowerCase()));
            }
            if (semester != null) {
                predicates.add(cb.equal(root.get("semester"), semester));
            }
            if (section != null && !section.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("section")), section.trim().toLowerCase()));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Map<Long, Long> solvedMap = toCountMap(progressRepository.countSolvedGroupedByStudent());
        Map<Long, Long> subMap = toCountMap(submissionRepository.countSubmissionsGroupedByStudent());

        return studentProfileRepository.findAll(spec).stream()
                .sorted(Comparator.comparing(StudentProfile::getFullName, String.CASE_INSENSITIVE_ORDER))
                .map(s -> new AdminStudentRowResponse(
                        s.getId(),
                        s.getFullName(),
                        s.getStudentId(),
                        s.getUniversityRollNumber(),
                        s.getUser().getEmail(),
                        s.getDepartment(),
                        s.getSemester(),
                        s.getSection(),
                        s.getAcademicYear(),
                        solvedMap.getOrDefault(s.getId(), 0L),
                        subMap.getOrDefault(s.getId(), 0L),
                        s.getUser().isActive()
                ))
                .toList();
    }

    public AdminStudentDetailResponse getStudentDetail(Long studentProfileId) {
        StudentProfile student = studentProfileRepository.findById(studentProfileId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student not found"));

        long totalSolved = progressRepository.countByStudentIdAndSolvedTrue(student.getId());
        long easySolved = progressRepository.countSolvedByStudentAndDifficulty(student.getId(), Difficulty.EASY);
        long mediumSolved = progressRepository.countSolvedByStudentAndDifficulty(student.getId(), Difficulty.MEDIUM);
        long hardSolved = progressRepository.countSolvedByStudentAndDifficulty(student.getId(), Difficulty.HARD);

        long totalSubmissions = submissionRepository.countByStudentId(student.getId());
        long acceptedSubmissions = submissionRepository.countByStudentIdAndStatus(student.getId(), SubmissionStatus.ACCEPTED);
        long failedSubmissions = totalSubmissions - acceptedSubmissions;

        List<SubmissionResponse> recentSubmissions = submissionRepository
                .findTop10ByStudentIdOrderBySubmittedAtDesc(student.getId())
                .stream()
                .map(submissionService::toResponse)
                .toList();

        Set<Long> solvedIds = progressRepository
                .findByStudentIdAndSolvedTrueOrderByFirstSolvedAtDesc(student.getId())
                .stream()
                .map(p -> p.getProblem().getId())
                .collect(Collectors.toSet());

        List<Problem> allActiveProblems = problemRepository.findByActiveTrueOrderByIdAsc();
        List<ProblemSummaryResponse> solvedProblems = new ArrayList<>();
        List<ProblemSummaryResponse> unsolvedProblems = new ArrayList<>();

        for (Problem p : allActiveProblems) {
            boolean isSolved = solvedIds.contains(p.getId());
            ProblemSummaryResponse summary = new ProblemSummaryResponse(
                    p.getId(),
                    p.getTitle(),
                    p.getDifficulty(),
                    p.getTopic(),
                    p.isActive(),
                    isSolved,
                    p.getTestCases().size()
            );
            if (isSolved) {
                solvedProblems.add(summary);
            } else {
                unsolvedProblems.add(summary);
            }
        }

        return new AdminStudentDetailResponse(
                student.getId(),
                student.getFullName(),
                student.getStudentId(),
                student.getUniversityRollNumber(),
                student.getUser().getEmail(),
                student.getDepartment(),
                student.getSemester(),
                student.getSection(),
                student.getAcademicYear(),
                student.getProfilePictureUrl(),
                student.getRegisteredAt(),
                totalSolved,
                easySolved,
                mediumSolved,
                hardSolved,
                totalSubmissions,
                acceptedSubmissions,
                failedSubmissions,
                recentSubmissions,
                solvedProblems,
                unsolvedProblems
        );
    }

    private Map<Long, Long> toCountMap(List<Object[]> rows) {
        Map<Long, Long> map = new HashMap<>();
        for (Object[] row : rows) {
            map.put(((Number) row[0]).longValue(), ((Number) row[1]).longValue());
        }
        return map;
    }
}
