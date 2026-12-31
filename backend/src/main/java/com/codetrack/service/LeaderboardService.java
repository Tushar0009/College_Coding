package com.codetrack.service;

import com.codetrack.dto.student.LeaderboardEntryResponse;
import com.codetrack.model.StudentProfile;
import com.codetrack.repository.StudentProblemProgressRepository;
import com.codetrack.repository.StudentProfileRepository;
import com.codetrack.repository.SubmissionRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@Transactional(readOnly = true)
public class LeaderboardService {

    private final StudentProfileRepository studentProfileRepository;
    private final StudentProblemProgressRepository progressRepository;
    private final SubmissionRepository submissionRepository;

    public LeaderboardService(
            StudentProfileRepository studentProfileRepository,
            StudentProblemProgressRepository progressRepository,
            SubmissionRepository submissionRepository) {
        this.studentProfileRepository = studentProfileRepository;
        this.progressRepository = progressRepository;
        this.submissionRepository = submissionRepository;
    }

    public List<LeaderboardEntryResponse> getLeaderboard(String department, Integer semester) {
        Specification<StudentProfile> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (department != null && !department.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("department")), department.trim().toLowerCase()));
            }
            if (semester != null) {
                predicates.add(cb.equal(root.get("semester"), semester));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        List<StudentProfile> students = studentProfileRepository.findAll(spec);

        Map<Long, Long> solvedMap = new HashMap<>();
        for (Object[] row : progressRepository.countSolvedGroupedByStudent()) {
            solvedMap.put(((Number) row[0]).longValue(), ((Number) row[1]).longValue());
        }

        Map<Long, Long> subMap = new HashMap<>();
        for (Object[] row : submissionRepository.countSubmissionsGroupedByStudent()) {
            subMap.put(((Number) row[0]).longValue(), ((Number) row[1]).longValue());
        }

        List<StudentProfile> sorted = students.stream()
                .sorted(Comparator
                        .comparingLong((StudentProfile s) -> solvedMap.getOrDefault(s.getId(), 0L)).reversed()
                        .thenComparingLong(s -> subMap.getOrDefault(s.getId(), 0L))
                        .thenComparing(StudentProfile::getFullName, String.CASE_INSENSITIVE_ORDER))
                .toList();

        List<LeaderboardEntryResponse> result = new ArrayList<>();
        int rank = 1;
        for (StudentProfile s : sorted) {
            result.add(new LeaderboardEntryResponse(
                    rank++,
                    s.getId(),
                    s.getFullName(),
                    s.getUniversityRollNumber(),
                    s.getDepartment(),
                    s.getSemester(),
                    s.getSection(),
                    solvedMap.getOrDefault(s.getId(), 0L),
                    subMap.getOrDefault(s.getId(), 0L)
            ));
        }
        return result;
    }

    public Map<String, Object> getFilterOptions() {
        return Map.of(
                "departments", studentProfileRepository.findDistinctDepartments(),
                "semesters", studentProfileRepository.findDistinctSemesters(),
                "sections", studentProfileRepository.findDistinctSections()
        );
    }
}
