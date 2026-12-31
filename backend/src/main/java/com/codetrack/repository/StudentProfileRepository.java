package com.codetrack.repository;

import com.codetrack.model.StudentProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface StudentProfileRepository extends JpaRepository<StudentProfile, Long>, JpaSpecificationExecutor<StudentProfile> {
    Optional<StudentProfile> findByUserId(Long userId);
    Optional<StudentProfile> findByUserEmailIgnoreCase(String email);
    boolean existsByUniversityRollNumberIgnoreCase(String universityRollNumber);
    boolean existsByStudentIdIgnoreCase(String studentId);

    @Query("SELECT DISTINCT s.department FROM StudentProfile s ORDER BY s.department")
    List<String> findDistinctDepartments();

    @Query("SELECT DISTINCT s.semester FROM StudentProfile s ORDER BY s.semester")
    List<Integer> findDistinctSemesters();

    @Query("SELECT DISTINCT s.section FROM StudentProfile s ORDER BY s.section")
    List<String> findDistinctSections();
}
