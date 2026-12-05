package com.ecommerce.payment.infrastructure.simulation;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * {@code payment.query-fault.*}: the fault active when Payment starts (docs/circuit-breaker.md).
 * It can be changed while running through {@code POST /actuator/paymentfault}.
 *
 * @param mode    PAYMENT_QUERY_FAULT, default NONE
 * @param delayMs sleep of the SLOW mode, PAYMENT_QUERY_FAULT_DELAY_MS, default 5000
 */
@ConfigurationProperties(prefix = "payment.query-fault")
public record QueryFaultProperties(QueryFaultMode mode, Long delayMs) {

    public static final long DEFAULT_DELAY_MS = 5000;

    public QueryFaultProperties {
        mode = mode == null ? QueryFaultMode.NONE : mode;
        delayMs = delayMs == null ? DEFAULT_DELAY_MS : delayMs;
        if (delayMs < 0) {
            throw new IllegalArgumentException("payment.query-fault.delay-ms must be >= 0");
        }
    }
}
