package com.codetrack.service;

import com.codetrack.dto.auth.*;
import com.codetrack.exception.ApiException;
import com.codetrack.model.Role;
import com.codetrack.model.StudentProfile;
import com.codetrack.model.User;
import com.codetrack.repository.StudentProfileRepository;
import com.codetrack.repository.UserRepository;
import com.codetrack.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final EmailService emailService;
    private final boolean devEchoToken;

    public AuthService(
            UserRepository userRepository,
            StudentProfileRepository studentProfileRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            EmailService emailService,
            @Value("${app.email.dev-echo-token:true}") boolean devEchoToken) {
        this.userRepository = userRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.emailService = emailService;
        this.devEchoToken = devEchoToken;
    }

    @Transactional
    public AuthResponse registerStudent(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        String roll = request.universityRollNumber().trim();
        String stuId = request.studentId().trim();

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        if (studentProfileRepository.existsByUniversityRollNumberIgnoreCase(roll)) {
            throw new ApiException(HttpStatus.CONFLICT, "This university roll number is already registered");
        }
        if (studentProfileRepository.existsByStudentIdIgnoreCase(stuId)) {
            throw new ApiException(HttpStatus.CONFLICT, "This Student ID is already registered");
        }

        User user = new User();
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(Role.STUDENT); // Always STUDENT; never allow public admin registration
        user.setActive(true);
        user = userRepository.save(user);

        StudentProfile profile = new StudentProfile();
        profile.setUser(user);
        profile.setFullName(request.fullName().trim());
        profile.setUniversityRollNumber(roll);
        profile.setStudentId(stuId);
        profile.setDepartment(request.department().trim());
        profile.setSemester(request.semester());
        profile.setSection(request.section().trim().toUpperCase());
        profile.setAcademicYear(request.academicYear().trim());
        profile = studentProfileRepository.save(profile);

        String token = jwtService.generateToken(user.getEmail(), user.getRole(), user.getId());
        return buildAuthResponse(token, user, profile);
    }

    public AuthResponse loginStudent(LoginRequest request) {
        User user = authenticate(request.email(), request.password());
        if (user.getRole() != Role.STUDENT) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Please use the Admin portal to sign in as faculty/admin");
        }
        StudentProfile profile = studentProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found"));
        String token = jwtService.generateToken(user.getEmail(), user.getRole(), user.getId());
        return buildAuthResponse(token, user, profile);
    }

    public AuthResponse loginAdmin(LoginRequest request) {
        User user = authenticate(request.email(), request.password());
        if (user.getRole() != Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied. Admin credentials required.");
        }
        String token = jwtService.generateToken(user.getEmail(), user.getRole(), user.getId());
        return new AuthResponse(token, user.getId(), user.getEmail(), Role.ADMIN,
                "Administrator", null, null, null, null, null);
    }

    public AuthResponse getCurrentUser(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        if (user.getRole() == Role.ADMIN) {
            return new AuthResponse(null, user.getId(), user.getEmail(), Role.ADMIN,
                    "Administrator", null, null, null, null, null);
        }
        StudentProfile profile = studentProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found"));
        return buildAuthResponse(null, user, profile);
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));

        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    @Transactional
    public Map<String, Object> forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElse(null);

        if (user == null) {
            return Map.of(
                    "message", "If an account exists for that email, reset instructions have been prepared.",
                    "emailConfigured", emailService.isEmailConfigured()
            );
        }

        String token = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        user.setResetToken(token);
        user.setResetTokenExpiry(LocalDateTime.now().plusMinutes(30));
        userRepository.save(user);

        boolean sent = emailService.sendEmail(
                user.getEmail(),
                "CodeTrack Password Reset Code",
                "Your CodeTrack password reset code is: " + token + "\nThis code expires in 30 minutes."
        );

        if (sent) {
            return Map.of(
                    "message", "Password reset code sent to your email address.",
                    "emailConfigured", true
            );
        }
        if (devEchoToken) {
            return Map.of(
                    "message", "Email server is not configured (demo mode). Use the reset code shown below.",
                    "emailConfigured", false,
                    "demoResetToken", token
            );
        }
        return Map.of(
                "message", "Email service is not configured on this server. Contact your administrator to reset your password.",
                "emailConfigured", false
        );
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByResetToken(request.token().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid or expired reset code"));

        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Reset code has expired. Please request a new one.");
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);
    }

    private User authenticate(String email, String password) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email.trim().toLowerCase(), password)
        );
        return userRepository.findByEmailIgnoreCase(email.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));
    }

    private AuthResponse buildAuthResponse(String token, User user, StudentProfile profile) {
        return new AuthResponse(
                token,
                user.getId(),
                user.getEmail(),
                user.getRole(),
                profile.getFullName(),
                profile.getUniversityRollNumber(),
                profile.getStudentId(),
                profile.getDepartment(),
                profile.getSemester(),
                profile.getSection()
        );
    }
}
