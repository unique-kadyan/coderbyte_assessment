package com.taskmanagement.security;

import java.util.regex.Pattern;

import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
public class InputSanitizer {

    private static final Pattern HTML_TAG_PATTERN = Pattern.compile("<[^>]*>");
    private static final Pattern SCRIPT_PATTERN = Pattern.compile(
            "(?i)(javascript:|on\\w+\\s*=|<\\s*script)", Pattern.CASE_INSENSITIVE);
    private static final Pattern SQL_INJECTION_PATTERN = Pattern.compile(
            "(?i)(('\\s*(OR|AND)\\s+')|" +
                    "(--\\s)|" +
                    "(;\\s*DROP\\s)|" +
                    "(;\\s*DELETE\\s)|" +
                    "(;\\s*INSERT\\s)|" +
                    "(;\\s*UPDATE\\s)|" +
                    "(UNION\\s+SELECT)|" +
                    "(OR\\s+1\\s*=\\s*1)|" +
                    "(OR\\s+'1'\\s*=\\s*'1'))",
            Pattern.CASE_INSENSITIVE);

    public String sanitize(String input) {
        if (input == null) {
            return null;
        }

        String sanitized = HTML_TAG_PATTERN.matcher(input).replaceAll("");
        sanitized = SCRIPT_PATTERN.matcher(sanitized).replaceAll("");
        sanitized = sanitized.trim();

        if (!sanitized.equals(input.trim())) {
            log.warn("Potentially malicious input detected and sanitized: {}", sanitizeForLog(input));
        }

        return sanitized;
    }

    public String sanitizeForLog(String input) {
        if (input == null) {
            return null;
        }
        return input.replace("\n", "[LF]")
                .replace("\r", "[CR]")
                .replace("\t", "[TAB]");
    }

    public boolean containsSqlPatterns(String input) {
        if (input == null) {
            return false;
        }

        boolean suspicious = SQL_INJECTION_PATTERN.matcher(input).find();
        if (suspicious) {
            log.warn("Potential SQL injection attempt detected: {}", sanitizeForLog(input));
        }
        return suspicious;
    }
}
