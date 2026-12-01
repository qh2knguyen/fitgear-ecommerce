package com.ecommerce.identity.application.port;

import com.ecommerce.identity.domain.model.User;

/** Issues access tokens. Implemented with JWT (common-security JwtService) in infrastructure.security. */
public interface TokenIssuer {

    IssuedToken issue(User user);

    record IssuedToken(String accessToken, long expiresInSeconds) {
    }
}
