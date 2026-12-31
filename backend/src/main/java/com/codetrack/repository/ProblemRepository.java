package com.codetrack.repository;

import com.codetrack.model.Difficulty;
import com.codetrack.model.Problem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ProblemRepository extends JpaRepository<Problem, Long>, JpaSpecificationExecutor<Problem> {
    long countByActiveTrue();
    long countByActiveTrueAndDifficulty(Difficulty difficulty);
    List<Problem> findByActiveTrueOrderByIdAsc();

    @Query("SELECT DISTINCT p.topic FROM Problem p WHERE p.active = true ORDER BY p.topic")
    List<String> findDistinctActiveTopics();

    @Query("SELECT DISTINCT p.topic FROM Problem p ORDER BY p.topic")
    List<String> findDistinctAllTopics();
}
