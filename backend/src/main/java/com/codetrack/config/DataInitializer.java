package com.codetrack.config;

import com.codetrack.model.*;
import com.codetrack.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final ProblemRepository problemRepository;
    private final TestCaseRepository testCaseRepository;
    private final SubmissionRepository submissionRepository;
    private final StudentProblemProgressRepository progressRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.seed-email:admin@codetrack.edu}")
    private String adminEmail;

    @Value("${app.admin.seed-password:Admin@123}")
    private String adminPassword;

    public DataInitializer(
            UserRepository userRepository,
            StudentProfileRepository studentProfileRepository,
            ProblemRepository problemRepository,
            TestCaseRepository testCaseRepository,
            SubmissionRepository submissionRepository,
            StudentProblemProgressRepository progressRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.problemRepository = problemRepository;
        this.testCaseRepository = testCaseRepository;
        this.submissionRepository = submissionRepository;
        this.progressRepository = progressRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedAdmin();
        List<Problem> problems = seedProblems();
        seedSampleStudents(problems);
    }

    private void seedAdmin() {
        if (!userRepository.existsByEmailIgnoreCase(adminEmail)) {
            User admin = new User();
            admin.setEmail(adminEmail.toLowerCase());
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setRole(Role.ADMIN);
            admin.setActive(true);
            userRepository.save(admin);
        }
    }

    private List<Problem> seedProblems() {
        if (problemRepository.count() > 0) {
            return problemRepository.findAll();
        }

        List<Problem> created = new ArrayList<>();

        // 1. Basic Programming - Easy
        created.add(createProblem(
                "Sum of Two Numbers",
                "Given two integers A and B, compute and print their sum.",
                Difficulty.EASY,
                "Basic Programming",
                "A single line containing two space-separated integers A and B.",
                "Print a single integer representing A + B.",
                "-10^9 <= A, B <= 10^9",
                "12 30",
                "42",
                "12 + 30 = 42.",
                2.0, 128000,
                List.of(
                        tc("12 30", "42", true, 1),
                        tc("-5 15", "10", false, 2),
                        tc("0 0", "0", false, 3),
                        tc("1000000 2000000", "3000000", false, 4)
                )
        ));

        // 2. Arrays - Easy
        created.add(createProblem(
                "Maximum Element in Array",
                "Given an array of N integers, find and print the maximum element in the array.",
                Difficulty.EASY,
                "Arrays",
                "First line contains N (size of array).\nSecond line contains N space-separated integers.",
                "Print a single integer — the largest element in the array.",
                "1 <= N <= 10^5\n-10^9 <= arr[i] <= 10^9",
                "5\n3 11 7 2 9",
                "11",
                "Among [3, 11, 7, 2, 9], the maximum value is 11.",
                2.0, 128000,
                List.of(
                        tc("5\n3 11 7 2 9", "11", true, 1),
                        tc("4\n-10 -3 -20 -5", "-3", false, 2),
                        tc("1\n42", "42", false, 3),
                        tc("6\n1 2 3 4 5 6", "6", false, 4)
                )
        ));

        // 3. Strings - Easy
        created.add(createProblem(
                "Palindrome String Check",
                "Given a lowercase string S, determine whether it is a palindrome (reads the same forwards and backwards). Print YES if it is a palindrome, otherwise print NO.",
                Difficulty.EASY,
                "Strings",
                "A single line containing string S without spaces.",
                "Print YES or NO.",
                "1 <= |S| <= 10^5",
                "racecar",
                "YES",
                "\"racecar\" reversed is \"racecar\", so it is a palindrome.",
                2.0, 128000,
                List.of(
                        tc("racecar", "YES", true, 1),
                        tc("codetrack", "NO", true, 2),
                        tc("madam", "YES", false, 3),
                        tc("a", "YES", false, 4),
                        tc("ab", "NO", false, 5)
                )
        ));

        // 4. Searching - Easy
        created.add(createProblem(
                "Binary Search Target Index",
                "Given a sorted array of N distinct integers in ascending order and a target integer K, return the 0-based index of K if found, otherwise print -1.",
                Difficulty.EASY,
                "Searching",
                "First line contains N and K separated by space.\nSecond line contains N sorted space-separated integers.",
                "Print the 0-based index of K, or -1 if not present.",
                "1 <= N <= 10^5\n-10^9 <= arr[i], K <= 10^9",
                "6 15\n2 5 8 12 15 20",
                "4",
                "15 is located at index 4 (0-based).",
                2.0, 128000,
                List.of(
                        tc("6 15\n2 5 8 12 15 20", "4", true, 1),
                        tc("5 7\n1 3 5 9 11", "-1", false, 2),
                        tc("4 1\n1 2 3 4", "0", false, 3),
                        tc("3 30\n10 20 30", "2", false, 4)
                )
        ));

        // 5. Mathematics - Easy
        created.add(createProblem(
                "Sum of Digits Until Single Digit",
                "Given a non-negative integer N, repeatedly sum its digits until the result has only one digit, and print that single digit.",
                Difficulty.EASY,
                "Mathematics",
                "A single line containing integer N.",
                "Print the resulting single-digit integer.",
                "0 <= N <= 10^18",
                "9875",
                "2",
                "9+8+7+5 = 29 -> 2+9 = 11 -> 1+1 = 2.",
                2.0, 128000,
                List.of(
                        tc("9875", "2", true, 1),
                        tc("0", "0", false, 2),
                        tc("38", "2", false, 3),
                        tc("999999999", "9", false, 4)
                )
        ));

        // 6. Number Theory - Medium
        created.add(createProblem(
                "Count Prime Numbers Up To N",
                "Given an integer N, count how many prime numbers exist that are less than or equal to N.",
                Difficulty.MEDIUM,
                "Number Theory",
                "A single integer N.",
                "Print the count of prime numbers <= N.",
                "0 <= N <= 10^6",
                "10",
                "4",
                "The primes <= 10 are 2, 3, 5, and 7 (total 4).",
                2.0, 128000,
                List.of(
                        tc("10", "4", true, 1),
                        tc("1", "0", false, 2),
                        tc("2", "1", false, 3),
                        tc("100", "25", false, 4)
                )
        ));

        // 7. Sorting - Medium
        created.add(createProblem(
                "Sort Array by Frequency and Value",
                "Given N integers, sort them in ascending order of their frequency. If two numbers have the same frequency, sort them in ascending order of their value.",
                Difficulty.MEDIUM,
                "Sorting",
                "First line contains integer N.\nSecond line contains N space-separated integers.",
                "Print the N sorted integers separated by spaces.",
                "1 <= N <= 1000\n-10^5 <= arr[i] <= 10^5",
                "6\n4 4 1 2 2 2",
                "1 4 4 2 2 2",
                "1 appears 1 time, 4 appears 2 times, 2 appears 3 times.",
                2.0, 128000,
                List.of(
                        tc("6\n4 4 1 2 2 2", "1 4 4 2 2 2", true, 1),
                        tc("5\n5 3 1 3 5", "1 3 3 5 5", false, 2),
                        tc("4\n10 10 10 10", "10 10 10 10", false, 3)
                )
        ));

        // 8. Stack - Medium
        created.add(createProblem(
                "Balanced Parentheses Validator",
                "Given a string containing only the characters '(', ')', '{', '}', '[' and ']', determine if the input string has valid balanced brackets. Print VALID or INVALID.",
                Difficulty.MEDIUM,
                "Stack",
                "A single line containing the bracket string.",
                "Print VALID if balanced, otherwise INVALID.",
                "1 <= |S| <= 10^5",
                "{[()]}",
                "VALID",
                "Every opening bracket is closed in the correct nested order.",
                2.0, 128000,
                List.of(
                        tc("{[()]}", "VALID", true, 1),
                        tc("{[(])}", "INVALID", true, 2),
                        tc("()[]{}", "VALID", false, 3),
                        tc("(((", "INVALID", false, 4)
                )
        ));

        // 9. Queue - Medium
        created.add(createProblem(
                "First Non-Repeating Character in Stream",
                "Given a lowercase string representing a stream of characters arriving one by one, for each character print the first non-repeating character seen so far, or '#' if none exists (without spaces).",
                Difficulty.MEDIUM,
                "Queue",
                "A single line containing lowercase string S.",
                "A single string of the same length showing the first non-repeating character at each step.",
                "1 <= |S| <= 10^5",
                "aabcbc",
                "a#bbbb",
                "Step 1: 'a' -> a\nStep 2: 'aa' -> #\nStep 3: 'aab' -> b\nStep 4: 'aabc' -> b\nStep 5: 'aabcb' -> b\nStep 6: 'aabcbc' -> b",
                2.0, 128000,
                List.of(
                        tc("aabcbc", "a#bbbb", true, 1),
                        tc("zz", "z#", false, 2),
                        tc("abc", "aaa", false, 3)
                )
        ));

        // 10. Recursion - Medium
        created.add(createProblem(
                "Tower of Hanoi Minimum Moves",
                "Given N disks in the classic Tower of Hanoi puzzle, compute the minimum number of moves required to transfer all disks from the source peg to the destination peg.",
                Difficulty.MEDIUM,
                "Recursion",
                "A single integer N (number of disks).",
                "Print a single integer representing minimum moves (modulo 1000000007).",
                "1 <= N <= 60",
                "3",
                "7",
                "For 3 disks, 2^3 - 1 = 7 moves are required.",
                2.0, 128000,
                List.of(
                        tc("3", "7", true, 1),
                        tc("1", "1", false, 2),
                        tc("4", "15", false, 3),
                        tc("10", "1023", false, 4)
                )
        ));

        // 11. Linked Lists - Medium
        created.add(createProblem(
                "Middle Node of Singly Linked List",
                "You are given N space-separated integers representing the elements of a singly linked list from head to tail. Print the value of the middle node. If N is even, print the second middle node.",
                Difficulty.MEDIUM,
                "Linked Lists",
                "First line contains integer N.\nSecond line contains N space-separated integers.",
                "Print the integer value of the middle node.",
                "1 <= N <= 10^5",
                "6\n1 2 3 4 5 6",
                "4",
                "The two middle elements are 3 and 4; the second middle node is 4.",
                2.0, 128000,
                List.of(
                        tc("6\n1 2 3 4 5 6", "4", true, 1),
                        tc("5\n10 20 30 40 50", "30", false, 2),
                        tc("1\n99", "99", false, 3)
                )
        ));

        // 12. Arrays / Hard
        created.add(createProblem(
                "Maximum Subarray Sum (Kadane)",
                "Given an integer array of size N (which may contain negative numbers), find the contiguous subarray (containing at least one number) which has the largest sum and print that maximum sum.",
                Difficulty.HARD,
                "Arrays",
                "First line contains N.\nSecond line contains N space-separated integers.",
                "Print a single integer — the maximum contiguous subarray sum.",
                "1 <= N <= 10^5\n-10^6 <= arr[i] <= 10^6",
                "9\n-2 1 -3 4 -1 2 1 -5 4",
                "6",
                "The subarray [4, -1, 2, 1] has the largest sum = 6.",
                2.0, 128000,
                List.of(
                        tc("9\n-2 1 -3 4 -1 2 1 -5 4", "6", true, 1),
                        tc("5\n-5 -2 -8 -1 -4", "-1", false, 2),
                        tc("4\n5 4 -1 7", "15", false, 3)
                )
        ));

        return created;
    }

    private Problem createProblem(
            String title, String description, Difficulty difficulty, String topic,
            String inputFormat, String outputFormat, String constraints,
            String sampleInput, String sampleOutput, String explanation,
            double timeLimit, int memoryLimit, List<TestCaseSeed> seeds) {
        Problem p = new Problem();
        p.setTitle(title);
        p.setDescription(description);
        p.setDifficulty(difficulty);
        p.setTopic(topic);
        p.setInputFormat(inputFormat);
        p.setOutputFormat(outputFormat);
        p.setConstraints(constraints);
        p.setSampleInput(sampleInput);
        p.setSampleOutput(sampleOutput);
        p.setExplanation(explanation);
        p.setTimeLimitSeconds(timeLimit);
        p.setMemoryLimitKb(memoryLimit);
        p.setActive(true);
        p = problemRepository.save(p);

        for (TestCaseSeed s : seeds) {
            TestCase tc = new TestCase();
            tc.setProblem(p);
            tc.setInput(s.input());
            tc.setExpectedOutput(s.expectedOutput());
            tc.setSample(s.sample());
            tc.setOrderIndex(s.order());
            testCaseRepository.save(tc);
        }
        return p;
    }

    private void seedSampleStudents(List<Problem> problems) {
        if (studentProfileRepository.count() > 0) {
            return;
        }

        StudentProfile aarav = createStudent(
                "Aarav Sharma", "aarav.sharma@codetrack.edu", "Student@123",
                "CS2024001", "STU-1001", "Computer Science", 5, "A", "2026-2027");
        StudentProfile priya = createStudent(
                "Priya Patel", "priya.patel@codetrack.edu", "Student@123",
                "CS2024002", "STU-1002", "Computer Science", 5, "A", "2026-2027");
        StudentProfile rohan = createStudent(
                "Rohan Verma", "rohan.verma@codetrack.edu", "Student@123",
                "IT2024015", "STU-1003", "Information Technology", 3, "B", "2026-2027");

        if (problems.size() >= 6) {
            recordSeedSubmission(aarav, problems.get(0), SubmissionStatus.ACCEPTED, 0.02);
            recordSeedSubmission(aarav, problems.get(1), SubmissionStatus.ACCEPTED, 0.04);
            recordSeedSubmission(aarav, problems.get(2), SubmissionStatus.ACCEPTED, 0.03);
            recordSeedSubmission(aarav, problems.get(5), SubmissionStatus.WRONG_ANSWER, 0.05);

            recordSeedSubmission(priya, problems.get(0), SubmissionStatus.ACCEPTED, 0.02);
            recordSeedSubmission(priya, problems.get(1), SubmissionStatus.ACCEPTED, 0.03);

            recordSeedSubmission(rohan, problems.get(0), SubmissionStatus.ACCEPTED, 0.03);
        }
    }

    private StudentProfile createStudent(
            String fullName, String email, String rawPassword,
            String roll, String studentId, String dept, int sem, String sec, String year) {
        User u = new User();
        u.setEmail(email);
        u.setPassword(passwordEncoder.encode(rawPassword));
        u.setRole(Role.STUDENT);
        u.setActive(true);
        u = userRepository.save(u);

        StudentProfile sp = new StudentProfile();
        sp.setUser(u);
        sp.setFullName(fullName);
        sp.setUniversityRollNumber(roll);
        sp.setStudentId(studentId);
        sp.setDepartment(dept);
        sp.setSemester(sem);
        sp.setSection(sec);
        sp.setAcademicYear(year);
        return studentProfileRepository.save(sp);
    }

    private void recordSeedSubmission(StudentProfile student, Problem problem, SubmissionStatus status, double execTime) {
        Submission sub = new Submission();
        sub.setStudent(student);
        sub.setProblem(problem);
        sub.setLanguage(ProgrammingLanguage.PYTHON);
        sub.setLanguageId(71);
        sub.setSourceCode("# Sample solution for " + problem.getTitle() + "\nprint('seeded')");
        sub.setStatus(status);
        sub.setExecutionTime(execTime);
        sub.setMemoryUsed(9420);
        sub.setPassedTestCases(status == SubmissionStatus.ACCEPTED ? 3 : 1);
        sub.setTotalTestCases(3);
        sub.setSubmittedAt(LocalDateTime.now().minusHours(2));
        submissionRepository.save(sub);

        StudentProblemProgress progress = progressRepository
                .findByStudentIdAndProblemId(student.getId(), problem.getId())
                .orElseGet(() -> {
                    StudentProblemProgress p = new StudentProblemProgress();
                    p.setStudent(student);
                    p.setProblem(problem);
                    p.setTotalAttempts(0);
                    return p;
                });
        progress.setTotalAttempts(progress.getTotalAttempts() + 1);
        progress.setLastAttemptedAt(LocalDateTime.now().minusHours(2));
        if (status == SubmissionStatus.ACCEPTED && !progress.isSolved()) {
            progress.setSolved(true);
            progress.setFirstSolvedAt(LocalDateTime.now().minusHours(2));
        }
        progressRepository.save(progress);
    }

    private TestCaseSeed tc(String input, String expected, boolean sample, int order) {
        return new TestCaseSeed(input, expected, sample, order);
    }

    private record TestCaseSeed(String input, String expectedOutput, boolean sample, int order) {}
}
