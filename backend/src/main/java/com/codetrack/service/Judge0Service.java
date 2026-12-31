package com.codetrack.service;

import com.codetrack.exception.ApiException;
import com.codetrack.model.ProgrammingLanguage;
import com.codetrack.model.SubmissionStatus;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

@Service
public class Judge0Service {

    private static final Logger log = LoggerFactory.getLogger(Judge0Service.class);

    private final RestTemplate restTemplate;
    private final String baseUrl;
    private final String apiKey;
    private final String apiHost;
    private final String authToken;
    private final int pollMaxAttempts;
    private final long pollIntervalMs;
    private final int cLangId;
    private final int cppLangId;
    private final int javaLangId;
    private final int pythonLangId;

    public Judge0Service(
            RestTemplate restTemplate,
            @Value("${judge0.base-url}") String baseUrl,
            @Value("${judge0.api-key:}") String apiKey,
            @Value("${judge0.api-host:}") String apiHost,
            @Value("${judge0.auth-token:}") String authToken,
            @Value("${judge0.poll-max-attempts:15}") int pollMaxAttempts,
            @Value("${judge0.poll-interval-ms:800}") long pollIntervalMs,
            @Value("${judge0.languages.c:50}") int cLangId,
            @Value("${judge0.languages.cpp:54}") int cppLangId,
            @Value("${judge0.languages.java:62}") int javaLangId,
            @Value("${judge0.languages.python:71}") int pythonLangId) {
        this.restTemplate = restTemplate;
        this.baseUrl = baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;
        this.apiKey = apiKey;
        this.apiHost = apiHost;
        this.authToken = authToken;
        this.pollMaxAttempts = pollMaxAttempts;
        this.pollIntervalMs = pollIntervalMs;
        this.cLangId = cLangId;
        this.cppLangId = cppLangId;
        this.javaLangId = javaLangId;
        this.pythonLangId = pythonLangId;
    }

    public int getLanguageId(ProgrammingLanguage language) {
        return switch (language) {
            case C -> cLangId;
            case CPP -> cppLangId;
            case JAVA -> javaLangId;
            case PYTHON -> pythonLangId;
        };
    }

    public ExecutionResult execute(
            ProgrammingLanguage language,
            String sourceCode,
            String stdin,
            Double timeLimitSeconds,
            Integer memoryLimitKb) {

        int languageId = getLanguageId(language);
        Map<String, Object> payload = new HashMap<>();
        payload.put("language_id", languageId);
        payload.put("source_code", encodeBase64(sourceCode));
        payload.put("stdin", encodeBase64(stdin != null ? stdin : ""));
        if (timeLimitSeconds != null && timeLimitSeconds > 0) {
            payload.put("cpu_time_limit", timeLimitSeconds);
        }
        if (memoryLimitKb != null && memoryLimitKb > 0) {
            payload.put("memory_limit", memoryLimitKb);
        }

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(payload, buildHeaders());
        String submitUrl = baseUrl + "/submissions?base64_encoded=true&wait=false";

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(submitUrl, entity, Map.class);
            Map<String, Object> body = response.getBody();
            if (body == null) {
                throw new ApiException(HttpStatus.BAD_GATEWAY, "Empty response from Judge0 compiler service");
            }

            // If Judge0 returned In Queue (1) or Processing (2), poll by token
            int statusId = extractStatusId(body);
            if ((statusId < 3) && body.get("token") != null) {
                body = pollSubmission(body.get("token").toString());
            }

            return parseResult(body);
        } catch (ApiException ex) {
            throw ex;
        } catch (HttpStatusCodeException ex) {
            log.error("Judge0 HTTP error {}: {}", ex.getStatusCode(), ex.getResponseBodyAsString());
            throw new ApiException(HttpStatus.BAD_GATEWAY,
                    "Judge0 compiler service returned HTTP " + ex.getStatusCode().value()
                            + ". Please check your Judge0 endpoint configuration or try again shortly.");
        } catch (ResourceAccessException ex) {
            log.error("Judge0 connection/timeout error: {}", ex.getMessage());
            throw new ApiException(HttpStatus.GATEWAY_TIMEOUT,
                    "Unable to reach Judge0 compiler service at " + baseUrl + ". Request timed out or connection refused.");
        } catch (Exception ex) {
            log.error("Unexpected Judge0 error", ex);
            throw new ApiException(HttpStatus.BAD_GATEWAY,
                    "Compiler execution failed: " + ex.getMessage());
        }
    }

    private Map<String, Object> pollSubmission(String token) {
        String pollUrl = baseUrl + "/submissions/" + token + "?base64_encoded=true";
        HttpEntity<Void> entity = new HttpEntity<>(buildHeaders());

        for (int attempt = 0; attempt < pollMaxAttempts; attempt++) {
            try {
                Thread.sleep(pollIntervalMs);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                break;
            }
            ResponseEntity<Map> res = restTemplate.exchange(pollUrl, HttpMethod.GET, entity, Map.class);
            Map<String, Object> body = res.getBody();
            if (body != null) {
                int statusId = extractStatusId(body);
                if (statusId >= 3) {
                    return body;
                }
            }
        }
        throw new ApiException(HttpStatus.GATEWAY_TIMEOUT, "Judge0 execution timed out while waiting for result");
    }

    @SuppressWarnings("unchecked")
    private int extractStatusId(Map<String, Object> body) {
        Object statusObj = body.get("status");
        if (statusObj instanceof Map<?, ?> statusMap) {
            Object idObj = statusMap.get("id");
            if (idObj instanceof Number num) {
                return num.intValue();
            }
        }
        return 0;
    }

    @SuppressWarnings("unchecked")
    private ExecutionResult parseResult(Map<String, Object> body) {
        int statusId = extractStatusId(body);
        String statusDescription = "Unknown";
        Object statusObj = body.get("status");
        if (statusObj instanceof Map<?, ?> statusMap && statusMap.get("description") != null) {
            statusDescription = statusMap.get("description").toString();
        }

        String stdout = decodeBase64(asString(body.get("stdout")));
        String stderr = decodeBase64(asString(body.get("stderr")));
        String compileOutput = decodeBase64(asString(body.get("compile_output")));
        String message = decodeBase64(asString(body.get("message")));

        Double time = null;
        if (body.get("time") != null) {
            try {
                time = Double.parseDouble(body.get("time").toString());
            } catch (NumberFormatException ignored) {
            }
        }

        Integer memory = null;
        if (body.get("memory") instanceof Number num) {
            memory = num.intValue();
        }

        SubmissionStatus mappedStatus = mapJudge0Status(statusId);
        return new ExecutionResult(statusId, statusDescription, mappedStatus, stdout, stderr, compileOutput, message, time, memory);
    }

    public static SubmissionStatus mapJudge0Status(int statusId) {
        return switch (statusId) {
            case 1, 2 -> SubmissionStatus.PENDING;
            case 3 -> SubmissionStatus.ACCEPTED;
            case 4 -> SubmissionStatus.WRONG_ANSWER;
            case 5 -> SubmissionStatus.TIME_LIMIT_EXCEEDED;
            case 6 -> SubmissionStatus.COMPILATION_ERROR;
            default -> SubmissionStatus.RUNTIME_ERROR;
        };
    }

    private HttpHeaders buildHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        if (apiKey != null && !apiKey.isBlank()) {
            headers.set("X-RapidAPI-Key", apiKey.trim());
        }
        if (apiHost != null && !apiHost.isBlank()) {
            headers.set("X-RapidAPI-Host", apiHost.trim());
        }
        if (authToken != null && !authToken.isBlank()) {
            headers.set("X-Auth-Token", authToken.trim());
        }
        return headers;
    }

    private String encodeBase64(String text) {
        return Base64.getEncoder().encodeToString(text.getBytes(StandardCharsets.UTF_8));
    }

    private String decodeBase64(String encoded) {
        if (encoded == null || encoded.isBlank()) {
            return "";
        }
        String cleaned = encoded.replaceAll("\\s+", "");
        try {
            return new String(Base64.getDecoder().decode(cleaned), StandardCharsets.UTF_8);
        } catch (IllegalArgumentException ex) {
            return encoded;
        }
    }

    private String asString(Object obj) {
        return obj != null ? obj.toString() : null;
    }

    public record ExecutionResult(
            int statusId,
            String statusDescription,
            SubmissionStatus mappedStatus,
            String stdout,
            String stderr,
            String compileOutput,
            String message,
            Double executionTime,
            Integer memoryUsed
    ) {}
}
