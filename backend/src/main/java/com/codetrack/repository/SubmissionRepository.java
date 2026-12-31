package com.codetrack.repository;

import com.codetrack.model.Submission;
import com.codetrack.model.SubmissionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {
    List<Submission> findByStudentIdOrderBySubmittedAtDesc(Long studentId);
    List<Submission> findByStudentIdAndProblemIdOrderBySubmittedAtDesc(Long studentId, Long problemId);
    List<Submission> findTop10ByStudentIdOrderBySubmittedAtDesc(Long studentId);
    long countByStudentId(Long studentId);
    long countByStudentIdAndStatus(Long studentId, SubmissionStatus status);
    long countByStatus(SubmissionStatus status);

    @Query("SELECT COUNT(DISTINCT s.student.id) FROM Submission s")
    long countDistinctActiveStudents();

    @Query("SELECT s.student.id, COUNT(s) FROM Submission s GROUP BY s.student.id")
    List<Object[]> countSubmissionsGroupedByStudent();

    void deleteByProblemId(Long problemId);
}
