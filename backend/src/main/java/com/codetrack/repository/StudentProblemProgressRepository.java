package com.codetrack.repository;

import com.codetrack.model.Difficulty;
import com.codetrack.model.StudentProblemProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface StudentProblemProgressRepository extends JpaRepository<StudentProblemProgress, Long> {
    Optional<StudentProblemProgress> findByStudentIdAndProblemId(Long studentId, Long problemId);
    List<StudentProblemProgress> findByStudentIdAndSolvedTrueOrderByFirstSolvedAtDesc(Long studentId);
    List<StudentProblemProgress> findByStudentId(Long studentId);
    long countByStudentIdAndSolvedTrue(Long studentId);
    long countBySolvedTrue();

    @Query("SELECT COUNT(p) FROM StudentProblemProgress p WHERE p.student.id = :studentId AND p.solved = true AND p.problem.difficulty = :difficulty")
    long countSolvedByStudentAndDifficulty(@Param("studentId") Long studentId, @Param("difficulty") Difficulty difficulty);

    @Query("SELECT p.student.id, COUNT(p) FROM StudentProblemProgress p WHERE p.solved = true GROUP BY p.student.id")
    List<Object[]> countSolvedGroupedByStudent();

    void deleteByProblemId(Long problemId);
}
