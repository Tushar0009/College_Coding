package com.codetrack.service;

import com.codetrack.dto.compiler.SubmissionResponse;
import com.codetrack.dto.student.*;
import com.codetrack.exception.ApiException;
import com.codetrack.model.*;
import com.codetrack.repository.*;
import com.codetrack.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class StudentService {

    private final StudentProfileRepository studentProfileRepository;
    private final UserRepository userRepository;
    private final ProblemRepository problemRepository;
    private final StudentProblemProgressRepository progressRepository;
    private final SubmissionRepository submissionRepository;
    private final SubmissionService submissionService;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final JwtService jwtService;
    private final boolean devEchoToken;
    private final SecureRandom random = new SecureRandom();

    public StudentService(
            StudentProfileRepository studentProfileRepository,
            UserRepository userRepository,
            ProblemRepository problemRepository,
            StudentProblemProgressRepository progressRepository,
            SubmissionRepository submissionRepository,
            SubmissionService submissionService,
            PasswordEncoder passwordEncoder,
            EmailService emailService,
            JwtService jwtService,
            @Value("${app.email.dev-echo-token:true}") boolean devEchoToken) {
        this.studentProfileRepository = studentProfileRepository;
        this.userRepository = userRepository;
        this.problemRepository = problemRepository;
        this.progressRepository = progressRepository;
        this.submissionRepository = submissionRepository;
        this.submissionService = submissionService;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.jwtService = jwtService;
        this.devEchoToken = devEchoToken;
    }

    public StudentProfileResponse getProfile(String email) {
        StudentProfile student = getStudentByEmail(email);
        return toProfileResponse(student);
    }

    @Transactional
    public StudentProfileResponse updateProfile(String email, UpdateProfileRequest request) {
        StudentProfile student = getStudentByEmail(email);

        // Students cannot modify role, studentId, or universityRollNumber
        student.setFullName(request.fullName().trim());
        if (request.department() != null && !request.department().isBlank()) {
            student.setDepartment(request.department().trim());
        }
        if (request.semester() != null) {
            student.setSemester(request.semester());
        }
        if (request.section() != null && !request.section().isBlank()) {
            student.setSection(request.section().trim().toUpperCase());
        }
        if (request.profilePictureUrl() != null) {
            student.setProfilePictureUrl(request.profilePictureUrl().trim());
        }

        student = studentProfileRepository.save(student);
        return toProfileResponse(student);
    }

    @Transactional
    public Map<String, Object> requestEmailChange(String currentEmail, RequestEmailChangeRequest request) {
        StudentProfile student = getStudentByEmail(currentEmail);
        User user = student.getUser();

        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }

        String newEmail = request.newEmail().trim().toLowerCase();
        if (newEmail.equalsIgnoreCase(user.getEmail())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "New email must be different from your current email");
        }
        if (userRepository.existsByEmailIgnoreCase(newEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "This email address is already in use");
        }

        String code = String.format("%06d", random.nextInt(1_000_000));
        student.setPendingEmail(newEmail);
        student.setEmailVerificationCode(code);
        student.setEmailVerificationExpiry(LocalDateTime.now().plusMinutes(15));
        studentProfileRepository.save(student);

        boolean sent = emailService.sendEmail(
                newEmail,
                "CodeTrack Email Verification Code",
                "Your verification code to update your CodeTrack email is: " + code + "\nThis code expires in 15 minutes."
        );

        Map<String, Object> result = new HashMap<>();
        result.put("pendingEmail", newEmail);
        result.put("emailConfigured", sent);
        if (sent) {
            result.put("message", "Verification code sent to " + newEmail);
        } else if (devEchoToken) {
            result.put("message", "SMTP not configured (demo mode). Enter the verification code shown below.");
            result.put("demoVerificationCode", code);
        } else {
            result.put("message", "Verification initiated, but email server is not configured.");
        }
        return result;
    }

    @Transactional
    public Map<String, Object> confirmEmailChange(String currentEmail, ConfirmEmailChangeRequest request) {
        StudentProfile student = getStudentByEmail(currentEmail);
        User user = student.getUser();

        if (student.getPendingEmail() == null || student.getEmailVerificationCode() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No pending email change request found");
        }
        if (student.getEmailVerificationExpiry() == null
                || student.getEmailVerificationExpiry().isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Verification code has expired");
        }
        if (!student.getEmailVerificationCode().equals(request.code().trim())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid verification code");
        }

        String newEmail = student.getPendingEmail();
        if (userRepository.existsByEmailIgnoreCase(newEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "This email address is already in use");
        }

        user.setEmail(newEmail);
        userRepository.save(user);

        student.setPendingEmail(null);
        student.setEmailVerificationCode(null);
        student.setEmailVerificationExpiry(null);
        studentProfileRepository.save(student);

        String newToken = jwtService.generateToken(user.getEmail(), user.getRole(), user.getId());
        return Map.of(
                "message", "Email updated successfully",
                "token", newToken,
                "email", newEmail,
                "profile", toProfileResponse(student)
        );
    }

    public StudentDashboardResponse getDashboard(String email) {
        StudentProfile student = getStudentByEmail(email);

        long totalProblems = problemRepository.countByActiveTrue();
        long totalSolved = progressRepository.countByStudentIdAndSolvedTrue(student.getId());
        long remaining = Math.max(0, totalProblems - totalSolved);
        long totalSubmissions = submissionRepository.countByStudentId(student.getId());

        double progressPct = totalProblems > 0
                ? Math.round((totalSolved * 1000.0) / totalProblems) / 10.0
                : 0.0;

        long easyTotal = problemRepository.countByActiveTrueAndDifficulty(Difficulty.EASY);
        long easySolved = progressRepository.countSolvedByStudentAndDifficulty(student.getId(), Difficulty.EASY);
        long mediumTotal = problemRepository.countByActiveTrueAndDifficulty(Difficulty.MEDIUM);
        long mediumSolved = progressRepository.countSolvedByStudentAndDifficulty(student.getId(), Difficulty.MEDIUM);
        long hardTotal = problemRepository.countByActiveTrueAndDifficulty(Difficulty.HARD);
        long hardSolved = progressRepository.countSolvedByStudentAndDifficulty(student.getId(), Difficulty.HARD);

        List<StudentDashboardResponse.SolvedProblemItem> recentlySolved = progressRepository
                .findByStudentIdAndSolvedTrueOrderByFirstSolvedAtDesc(student.getId())
                .stream()
                .limit(5)
                .map(p -> new StudentDashboardResponse.SolvedProblemItem(
                        p.getProblem().getId(),
                        p.getProblem().getTitle(),
                        p.getProblem().getDifficulty().name(),
                        p.getProblem().getTopic(),
                        p.getFirstSolvedAt()
                ))
                .toList();

        List<SubmissionResponse> recentActivity = submissionRepository
                .findTop10ByStudentIdOrderBySubmittedAtDesc(student.getId())
                .stream()
                .map(submissionService::toResponse)
                .toList();

        return new StudentDashboardResponse(
                student.getFullName(),
                student.getDepartment(),
                student.getSemester(),
                totalProblems,
                totalSolved,
                remaining,
                totalSubmissions,
                progressPct,
                easyTotal,
                easySolved,
                mediumTotal,
                mediumSolved,
                hardTotal,
                hardSolved,
                recentlySolved,
                recentActivity
        );
    }

    private StudentProfile getStudentByEmail(String email) {
        return studentProfileRepository.findByUserEmailIgnoreCase(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found"));
    }

    private StudentProfileResponse toProfileResponse(StudentProfile student) {
        long totalSolved = progressRepository.countByStudentIdAndSolvedTrue(student.getId());
        long easySolved = progressRepository.countSolvedByStudentAndDifficulty(student.getId(), Difficulty.EASY);
        long mediumSolved = progressRepository.countSolvedByStudentAndDifficulty(student.getId(), Difficulty.MEDIUM);
        long hardSolved = progressRepository.countSolvedByStudentAndDifficulty(student.getId(), Difficulty.HARD);
        long totalSubmissions = submissionRepository.countByStudentId(student.getId());
        long acceptedSubmissions = submissionRepository.countByStudentIdAndStatus(student.getId(), SubmissionStatus.ACCEPTED);

        return new StudentProfileResponse(
                student.getId(),
                student.getFullName(),
                student.getUser().getEmail(),
                student.getUniversityRollNumber(),
                student.getStudentId(),
                student.getDepartment(),
                student.getSemester(),
                student.getSection(),
                student.getAcademicYear(),
                student.getProfilePictureUrl(),
                student.getRegisteredAt(),
                student.getPendingEmail(),
                totalSolved,
                easySolved,
                mediumSolved,
                hardSolved,
                totalSubmissions,
                acceptedSubmissions
        );
    }
}
