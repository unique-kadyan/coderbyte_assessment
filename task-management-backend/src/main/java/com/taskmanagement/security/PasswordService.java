package com.taskmanagement.security;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class PasswordService {

    private final PasswordEncoder passwordEncoder;

    public String hashPassword(String rawPassword) {
        String hashed = passwordEncoder.encode(rawPassword);
        log.debug("Password hashed successfully");
        return hashed;
    }

    public boolean verifyPassword(String rawPassword, String hashedPassword) {
        boolean matches = passwordEncoder.matches(rawPassword, hashedPassword);
        if (!matches) {
            log.debug("Password verification failed");
        }
        return matches;
    }
}
