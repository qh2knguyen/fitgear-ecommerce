package com.ecommerce.payment.infrastructure.simulation;

/**
 * What {@code GET /payments/order/{orderId}} does while a fault is simulated (M4 circuit breaker demo).
 */
public enum QueryFaultMode {
    /** Normal behaviour. */
    NONE,
    /** Answer 500 at once. */
    ERROR,
    /** Sleep {@code delayMs} (default 5000 ms, above Order's 3 s Feign read timeout), then answer normally. */
    SLOW
}
