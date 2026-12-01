package com.ecommerce.common.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.Base64;
import java.util.List;

/**
 * {@code app.security.*}. Every service maps {@code app.security.jwt.secret} to the env variable JWT_SECRET.
 *
 * @param jwt         token settings
 * @param publicPaths paths open without a token, in addition to Swagger, health and /error
 */
@ConfigurationProperties(prefix = "app.security")
public record SecurityProperties(Jwt jwt, List<String> publicPaths) {

    public SecurityProperties {
        if (jwt == null) {
            jwt = new Jwt(null, 0, null);
        }
        publicPaths = publicPaths == null ? List.of() : List.copyOf(publicPaths);
    }

    /**
     * @param secret       Base64 of at least 32 random bytes (HS256)
     * @param expirationMs token lifetime, default 1 hour
     * @param issuer       {@code iss} claim, default identity-service
     */
    public record Jwt(String secret, long expirationMs, String issuer) {

        public static final long DEFAULT_EXPIRATION_MS = 3_600_000;
        public static final String DEFAULT_ISSUER = "identity-service";

        public Jwt {
            if (expirationMs <= 0) {
                expirationMs = DEFAULT_EXPIRATION_MS;
            }
            if (issuer == null || issuer.isBlank()) {
                issuer = DEFAULT_ISSUER;
            }
        }

        /** Decodes the secret, failing fast with a readable message when it is missing or too short. */
        public byte[] secretBytes() {
            if (secret == null || secret.isBlank()) {
                throw new IllegalStateException(
                        "JWT secret is not set: define JWT_SECRET (Base64, >= 32 bytes) in .env or the environment");
            }
            byte[] bytes;
            try {
                bytes = Base64.getDecoder().decode(secret.trim());
            } catch (IllegalArgumentException e) {
                throw new IllegalStateException("JWT_SECRET must be Base64 encoded", e);
            }
            if (bytes.length < 32) {
                throw new IllegalStateException(
                        "JWT_SECRET must decode to at least 32 bytes (got " + bytes.length + ")");
            }
            return bytes;
        }
    }
}
