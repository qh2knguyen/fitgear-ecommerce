package com.ecommerce.identity.infrastructure.security;

import com.ecommerce.common.security.JwtService;
import com.ecommerce.identity.application.port.TokenIssuer;
import com.ecommerce.identity.domain.model.User;
import org.springframework.stereotype.Component;

/** Issues JWTs with the shared {@link JwtService}, so every service can verify them with the same secret. */
@Component
public class JwtTokenIssuer implements TokenIssuer {

    private final JwtService jwtService;

    public JwtTokenIssuer(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    public IssuedToken issue(User user) {
        var roles = user.getRoles().stream().map(Enum::name).sorted().toList();
        String token = jwtService.generateToken(user.getId(), user.getEmail(), roles);
        return new IssuedToken(token, jwtService.expiresInSeconds());
    }
}
