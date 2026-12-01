package com.ecommerce.common.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.JwtParser;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Collection;
import java.util.Date;
import java.util.List;
import java.util.UUID;

/**
 * Issues and verifies HS256 JWTs. Claims: sub = userId, email, roles, iss, iat, exp (see docs/api.md).
 */
public class JwtService {

    static final String CLAIM_EMAIL = "email";
    static final String CLAIM_ROLES = "roles";

    private final SecretKey key;
    private final Duration expiration;
    private final String issuer;
    private final Clock clock;
    private final JwtParser parser;

    public JwtService(SecurityProperties.Jwt properties, Clock clock) {
        this.key = Keys.hmacShaKeyFor(properties.secretBytes());
        this.expiration = Duration.ofMillis(properties.expirationMs());
        this.issuer = properties.issuer();
        this.clock = clock;
        this.parser = Jwts.parser()
                .verifyWith(key)
                .requireIssuer(issuer)
                .clock(() -> Date.from(clock.instant()))
                .build();
    }

    public String generateToken(UUID userId, String email, Collection<String> roles) {
        Instant now = clock.instant();
        return Jwts.builder()
                .subject(userId.toString())
                .claim(CLAIM_EMAIL, email)
                .claim(CLAIM_ROLES, List.copyOf(roles))
                .issuer(issuer)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(expiration)))
                .signWith(key, Jwts.SIG.HS256)
                .compact();
    }

    /** Lifetime of tokens issued by {@link #generateToken}, in seconds. */
    public long expiresInSeconds() {
        return expiration.toSeconds();
    }

    /**
     * Verifies signature, issuer and expiry.
     *
     * @throws InvalidTokenException when the token cannot be trusted
     */
    public AuthenticatedUser parse(String token) {
        try {
            Claims claims = parser.parseSignedClaims(token).getPayload();
            UUID userId = UUID.fromString(claims.getSubject());
            List<?> rawRoles = claims.get(CLAIM_ROLES, List.class);
            List<String> roles = rawRoles == null ? List.of() : rawRoles.stream().map(String::valueOf).toList();
            return new AuthenticatedUser(userId, claims.get(CLAIM_EMAIL, String.class), roles);
        } catch (ExpiredJwtException e) {
            throw new InvalidTokenException("Token has expired", e);
        } catch (JwtException | IllegalArgumentException | NullPointerException e) {
            throw new InvalidTokenException("Token is invalid", e);
        }
    }
}
