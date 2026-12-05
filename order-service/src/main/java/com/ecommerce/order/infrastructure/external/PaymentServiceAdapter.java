package com.ecommerce.order.infrastructure.external;

import com.ecommerce.order.application.port.PaymentInfo;
import com.ecommerce.order.application.port.PaymentLookup;
import com.ecommerce.order.application.port.PaymentQueryPort;
import feign.FeignException;
import io.github.resilience4j.circuitbreaker.CallNotPermittedException;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.util.UUID;

/**
 * {@link PaymentQueryPort} over Feign, protected by circuit breaker {@value #CIRCUIT_BREAKER}.
 * 404 means "not processed yet" and is handled inside the call, so it is not a breaker failure.
 * Any failure (timeout, 5xx, circuit OPEN) ends in the fallback, which answers
 * {@link PaymentLookup.Unavailable} so GET /orders/{id} still returns 200.
 */
@Component
public class PaymentServiceAdapter implements PaymentQueryPort {

    static final String CIRCUIT_BREAKER = "paymentService";
    static final String UNAVAILABLE_MESSAGE = "Payment service is temporarily unavailable";

    private static final Logger log = LoggerFactory.getLogger(PaymentServiceAdapter.class);

    private final PaymentClient client;

    public PaymentServiceAdapter(PaymentClient client) {
        this.client = client;
    }

    @Override
    @CircuitBreaker(name = CIRCUIT_BREAKER, fallbackMethod = "findFallback")
    public PaymentLookup findByOrderId(UUID orderId) {
        try {
            PaymentClient.PaymentResponse p = client.getByOrderId(orderId);
            return new PaymentLookup.Found(new PaymentInfo(p.paymentId(), p.status(), p.amount(), p.method(),
                    p.failureReason(), p.createdAt()));
        } catch (FeignException.NotFound e) {
            return new PaymentLookup.NotYetProcessed();
        }
    }

    @SuppressWarnings("unused")
    public PaymentLookup findFallback(UUID orderId, Throwable t) {
        if (t instanceof CallNotPermittedException) {
            // Circuit OPEN: expected under load, one line per request would bury the [CB] transitions.
            log.debug("Payment call short-circuited for order {}", orderId);
        } else {
            log.warn("Payment unavailable for order {}: {}", orderId, t.toString());
        }
        return new PaymentLookup.Unavailable(UNAVAILABLE_MESSAGE);
    }
}
