package com.codetrack;

import com.codetrack.dto.auth.LoginRequest;
import com.codetrack.dto.auth.RegisterRequest;
import com.codetrack.dto.compiler.SubmitSolutionRequest;
import com.codetrack.dto.problem.ProblemRequest;
import com.codetrack.dto.problem.TestCaseDto;
import com.codetrack.model.Difficulty;
import com.codetrack.model.ProgrammingLanguage;
import com.codetrack.model.SubmissionStatus;
import com.codetrack.service.Judge0Service;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CodeTrackIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private Judge0Service judge0Service;

    private String loginAsAdmin() throws Exception {
        LoginRequest req = new LoginRequest("admin@codetrack.edu", "Admin@123");
        MvcResult res = mockMvc.perform(post("/api/auth/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("token").asText();
    }

    @Test
    void studentRegistrationRoleIsolationAndHiddenTestCasesProtection() throws Exception {
        RegisterRequest reg = new RegisterRequest(
                "Neha Kulkarni",
                "neha.test@codetrack.edu",
                "Secret@123",
                "EC2026999",
                "STU-9999",
                "Electronics",
                4,
                "A",
                "2026-2027"
        );

        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reg)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("STUDENT"))
                .andReturn();

        String studentToken = objectMapper.readTree(regRes.getResponse().getContentAsString()).get("token").asText();

        // Student cannot access admin endpoints
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        // Student cannot log into admin portal
        mockMvc.perform(post("/api/auth/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest("neha.test@codetrack.edu", "Secret@123"))))
                .andExpect(status().isForbidden());

        // Student problem view only returns sample test cases (not hidden ones)
        mockMvc.perform(get("/api/problems/1")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sampleTestCases", hasSize(1)))
                .andExpect(jsonPath("$.sampleTestCases[0].sample").value(true));
    }

    @Test
    void submitSolutionUpdatesUniqueProgressWithoutDuplicates() throws Exception {
        RegisterRequest reg = new RegisterRequest(
                "Vikram Rao",
                "vikram.test@codetrack.edu",
                "Secret@123",
                "CS2026888",
                "STU-8888",
                "Computer Science",
                6,
                "B",
                "2026-2027"
        );
        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reg)))
                .andExpect(status().isCreated())
                .andReturn();
        String studentToken = objectMapper.readTree(regRes.getResponse().getContentAsString()).get("token").asText();

        when(judge0Service.getLanguageId(ProgrammingLanguage.PYTHON)).thenReturn(71);

        // Mock exact expected outputs for Problem #1 (4 test cases: "42", "10", "0", "3000000")
        when(judge0Service.execute(eq(ProgrammingLanguage.PYTHON), anyString(), eq("12 30"), any(), any()))
                .thenReturn(new Judge0Service.ExecutionResult(3, "Accepted", SubmissionStatus.ACCEPTED, "42\n", "", "", "", 0.01, 5000));
        when(judge0Service.execute(eq(ProgrammingLanguage.PYTHON), anyString(), eq("-5 15"), any(), any()))
                .thenReturn(new Judge0Service.ExecutionResult(3, "Accepted", SubmissionStatus.ACCEPTED, "10\n", "", "", "", 0.01, 5000));
        when(judge0Service.execute(eq(ProgrammingLanguage.PYTHON), anyString(), eq("0 0"), any(), any()))
                .thenReturn(new Judge0Service.ExecutionResult(3, "Accepted", SubmissionStatus.ACCEPTED, "0\n", "", "", "", 0.01, 5000));
        when(judge0Service.execute(eq(ProgrammingLanguage.PYTHON), anyString(), eq("1000000 2000000"), any(), any()))
                .thenReturn(new Judge0Service.ExecutionResult(3, "Accepted", SubmissionStatus.ACCEPTED, "3000000\n", "", "", "", 0.02, 5100));

        SubmitSolutionRequest subReq = new SubmitSolutionRequest(1L, ProgrammingLanguage.PYTHON, "a,b=map(int,input().split());print(a+b)");

        // First Accepted submission
        mockMvc.perform(post("/api/submissions/submit")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(subReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.passedTestCases").value(4));

        // Second Accepted submission for the same problem
        mockMvc.perform(post("/api/submissions/submit")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(subReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACCEPTED"));

        // Dashboard must show totalSolved = 1, totalSubmissions = 2
        mockMvc.perform(get("/api/student/dashboard")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalSolved").value(1))
                .andExpect(jsonPath("$.totalSubmissions").value(2));
    }

    @Test
    void adminCanCreateProblemAndSearchStudentByRollNumber() throws Exception {
        String adminToken = loginAsAdmin();

        ProblemRequest problemReq = new ProblemRequest(
                "Even or Odd Checker",
                "Given integer N, print EVEN if N is even else ODD.",
                Difficulty.EASY,
                "Basic Programming",
                "Single integer N",
                "EVEN or ODD",
                "1 <= N <= 10^6",
                "4",
                "EVEN",
                "4 is divisible by 2.",
                2.0,
                128000,
                true,
                List.of(
                        new TestCaseDto(null, "4", "EVEN", true, 1),
                        new TestCaseDto(null, "7", "ODD", false, 2)
                )
        );

        MvcResult createdRes = mockMvc.perform(post("/api/admin/problems")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(problemReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Even or Odd Checker"))
                .andExpect(jsonPath("$.testCases", hasSize(2)))
                .andReturn();

        JsonNode createdNode = objectMapper.readTree(createdRes.getResponse().getContentAsString());
        long newProblemId = createdNode.get("id").asLong();

        // Admin searches seeded student by university roll number
        mockMvc.perform(get("/api/admin/students")
                        .param("query", "CS2024002")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].fullName").value("Priya Patel"));

        // Clean up created problem
        mockMvc.perform(delete("/api/admin/problems/" + newProblemId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    void profileUpdateLocksRollNumberAndCompilerRunCodeWorks() throws Exception {
        LoginRequest loginReq = new LoginRequest("aarav.sharma@codetrack.edu", "Student@123");
        MvcResult loginRes = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginReq)))
                .andExpect(status().isOk())
                .andReturn();
        String token = objectMapper.readTree(loginRes.getResponse().getContentAsString()).get("token").asText();

        // Update profile fullName and section; roll number must stay CS2024001
        mockMvc.perform(put("/api/student/profile")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Aarav K. Sharma\",\"section\":\"B\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Aarav K. Sharma"))
                .andExpect(jsonPath("$.universityRollNumber").value("CS2024001"))
                .andExpect(jsonPath("$.studentId").value("STU-1001"));

        // Run code via Judge0 mock
        when(judge0Service.execute(eq(ProgrammingLanguage.CPP), anyString(), eq("5"), any(), any()))
                .thenReturn(new Judge0Service.ExecutionResult(3, "Accepted", SubmissionStatus.ACCEPTED, "25\n", "", "", "", 0.015, 2048));

        mockMvc.perform(post("/api/compiler/run")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"problemId\":1,\"language\":\"CPP\",\"sourceCode\":\"int main(){return 0;}\",\"customInput\":\"5\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.stdout").value("25\n"))
                .andExpect(jsonPath("$.executionTime").value(0.015));

        // Leaderboard filter by department
        mockMvc.perform(get("/api/leaderboard")
                        .param("department", "Computer Science")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(2))));
    }
}
