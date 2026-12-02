package com.ecommerce.order.infrastructure.external;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;
import java.util.UUID;

/**
 * Identity service over HTTP. The caller's JWT is added by {@link AuthorizationForwardingInterceptor}.
 * Use it through {@link IdentityServiceAdapter}, which adds the circuit breaker.
 */
@FeignClient(name = "identity-service", url = "${app.clients.identity-url}")
public interface IdentityClient {

    @GetMapping("/auth/validate")
    ValidateTokenResponse validate();

    /** Body of GET /auth/validate (identity-service ValidateTokenResponse). */
    record ValidateTokenResponse(boolean valid, UUID userId, String email, List<String> roles) {
    }
}
