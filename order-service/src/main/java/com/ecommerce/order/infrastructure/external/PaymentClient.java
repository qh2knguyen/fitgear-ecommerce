package com.ecommerce.order.infrastructure.external;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * Payment service over HTTP. The caller's JWT is added by {@link AuthorizationForwardingInterceptor}.
 * Use it through {@link PaymentServiceAdapter}, which adds the circuit breaker.
 */
@FeignClient(name = "payment-service", url = "${app.clients.payment-url}")
public interface PaymentClient {

    @GetMapping("/payments/order/{orderId}")
    PaymentResponse getByOrderId(@PathVariable("orderId") UUID orderId);

    /** Body of GET /payments/order/{orderId} (payment-service PaymentResponse). */
    record PaymentResponse(UUID paymentId, UUID orderId, BigDecimal amount, String method, String status,
                           String failureReason, Instant createdAt, Instant updatedAt) {
    }
}
