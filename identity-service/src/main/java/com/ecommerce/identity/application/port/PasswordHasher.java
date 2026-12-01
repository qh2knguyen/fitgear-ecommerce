package com.ecommerce.identity.application.port;

/** Hashes and checks passwords. Implemented with BCrypt in infrastructure.security. */
public interface PasswordHasher {

    String hash(String rawPassword);

    boolean matches(String rawPassword, String hash);
}
