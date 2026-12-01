package com.ecommerce.common.security;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Base64;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final String SECRET = Base64.getEncoder().encodeToString(new byte[48]);
    private static final Instant NOW = Instant.parse("2026-12-01T10:00:00Z");

    private final SecurityProperties.Jwt props = new SecurityProperties.Jwt(SECRET, 3_600_000, null);
    private final JwtService service = new JwtService(props, Clock.fixed(NOW, ZoneOffset.UTC));

    @Test
    void generatedTokenIsParsedBack() {
        UUID id = UUID.randomUUID();
        String token = service.generateToken(id, "alice@example.com", List.of(Roles.CUSTOMER));

        AuthenticatedUser user = service.parse(token);

        assertThat(user.userId()).isEqualTo(id);
        assertThat(user.email()).isEqualTo("alice@example.com");
        assertThat(user.roles()).containsExactly(Roles.CUSTOMER);
        assertThat(service.expiresInSeconds()).isEqualTo(3600);
    }

    @Test
    void expiredTokenIsRejected() {
        String token = service.generateToken(UUID.randomUUID(), "a@b.c", List.of(Roles.CUSTOMER));
        var later = new JwtService(props, Clock.fixed(NOW.plusSeconds(3601), ZoneOffset.UTC));

        assertThatThrownBy(() -> later.parse(token))
                .isInstanceOf(InvalidTokenException.class)
                .hasMessage("Token has expired");
    }

    @Test
    void tokenSignedWithAnotherSecretIsRejected() {
        byte[] other = new byte[48];
        other[0] = 1;
        var foreign = new JwtService(new SecurityProperties.Jwt(Base64.getEncoder().encodeToString(other), 0, null),
                Clock.fixed(NOW, ZoneOffset.UTC));
        String token = foreign.generateToken(UUID.randomUUID(), "a@b.c", List.of(Roles.ADMIN));

        assertThatThrownBy(() -> service.parse(token))
                .isInstanceOf(InvalidTokenException.class)
                .hasMessage("Token is invalid");
    }

    @Test
    void garbageIsRejected() {
        assertThatThrownBy(() -> service.parse("not-a-jwt")).isInstanceOf(InvalidTokenException.class);
    }

    @Test
    void missingOrShortSecretFailsFast() {
        assertThatThrownBy(() -> new SecurityProperties.Jwt("", 0, null).secretBytes())
                .isInstanceOf(IllegalStateException.class).hasMessageContaining("JWT_SECRET");
        String shortSecret = Base64.getEncoder().encodeToString(new byte[16]);
        assertThatThrownBy(() -> new SecurityProperties.Jwt(shortSecret, 0, null).secretBytes())
                .isInstanceOf(IllegalStateException.class).hasMessageContaining("at least 32 bytes");
    }
}
