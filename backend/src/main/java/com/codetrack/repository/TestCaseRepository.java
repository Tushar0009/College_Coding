package com.codetrack.repository;

import com.codetrack.model.TestCase;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TestCaseRepository extends JpaRepository<TestCase, Long> {
    List<TestCase> findByProblemIdOrderByOrderIndexAscIdAsc(Long problemId);
    List<TestCase> findByProblemIdAndSampleTrueOrderByOrderIndexAscIdAsc(Long problemId);
    void deleteByProblemId(Long problemId);
}
