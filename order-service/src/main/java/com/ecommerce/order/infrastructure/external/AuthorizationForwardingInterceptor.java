package com.ecommerce.order.infrastructure.external;

import feign.RequestInterceptor;
import feign.RequestTemplate;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * Adds {@code Authorization: Bearer <jwt of the current caller>} to every Feign request, so Identity and
 * Payment authenticate the same user that called Order. The raw token is the credentials of the
 * Authentication that common-security's JwtAuthFilter put into the SecurityContext.
 * <p>
 * Feign calls run on the request thread (the circuit breaker does not switch threads), so the
 * SecurityContext is available here. Being a bean, it applies to every Feign client.
 */
@Component
public class AuthorizationForwardingInterceptor implements RequestInterceptor {

    static final String BEARER_PREFIX = "Bearer ";

    @Override
    public void apply(RequestTemplate template) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getCredentials() instanceof String token && !token.isBlank()) {
            template.header(HttpHeaders.AUTHORIZATION, BEARER_PREFIX + token);
        }
    }
}
