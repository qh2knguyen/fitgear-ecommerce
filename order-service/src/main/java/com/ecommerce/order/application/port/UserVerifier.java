package com.ecommerce.order.application.port;

import com.ecommerce.order.application.exception.IdentityUnavailableException;
import com.ecommerce.order.application.exception.UserNotVerifiedException;

import java.util.UUID;

/**
 * Asks Identity whether the caller of the current request is a real, existing user
 * (Feign GET /auth/validate with the caller's JWT forwarded).
 */
public interface UserVerifier {

    /**
     * @throws UserNotVerifiedException     Identity rejected the token, or it belongs to another user
     * @throws IdentityUnavailableException Identity could not be reached (circuit open, timeout, 5xx)
     */
    void verify(UUID userId);
}
