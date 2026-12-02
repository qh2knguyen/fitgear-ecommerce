package com.ecommerce.order.infrastructure.external;

import com.ecommerce.order.application.exception.IdentityUnavailableException;
import com.ecommerce.order.application.exception.UserNotVerifiedException;
import com.ecommerce.order.application.port.UserVerifier;
import feign.FeignException;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.util.UUID;

/**
 * {@link UserVerifier} over Feign, protected by circuit breaker {@value #CIRCUIT_BREAKER}.
 * <ul>
 *   <li>Identity says 401/403, or the token belongs to someone else: {@link UserNotVerifiedException}.
 *       This is an answer, not an outage, so it is in the breaker's ignore-exceptions (application.yml)
 *       and is rethrown unchanged by the fallback.</li>
 *   <li>Anything else (timeout, connection refused, 5xx, circuit OPEN): {@link IdentityUnavailableException}.</li>
 * </ul>
 */
@Component
public class IdentityServiceAdapter implements UserVerifier {

    static final String CIRCUIT_BREAKER = "identityService";

    private static final Logger log = LoggerFactory.getLogger(IdentityServiceAdapter.class);

    private final IdentityClient client;

    public IdentityServiceAdapter(IdentityClient client) {
        this.client = client;
    }

    @Override
    @CircuitBreaker(name = CIRCUIT_BREAKER, fallbackMethod = "verifyFallback")
    public void verify(UUID userId) {
        IdentityClient.ValidateTokenResponse response;
        try {
            response = client.validate();
        } catch (FeignException.Unauthorized | FeignException.Forbidden e) {
            throw new UserNotVerifiedException("Identity rejected the token");
        }
        if (response == null || !response.valid() || !userId.equals(response.userId())) {
            throw new UserNotVerifiedException("Identity could not confirm the user of the token");
        }
    }

    /** Resilience4j picks the fallback whose exception type matches best: this one for rejections. */
    @SuppressWarnings("unused")
    private void verifyFallback(UUID userId, UserNotVerifiedException e) {
        throw e;
    }

    @SuppressWarnings("unused")
    private void verifyFallback(UUID userId, Throwable t) {
        log.warn("Identity unavailable, cannot verify user {}: {}", userId, t.toString());
        throw new IdentityUnavailableException(t);
    }
}
