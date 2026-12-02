package com.ecommerce.payment.infrastructure.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * {@code payment.*}: demo switches, set through environment variables (docs/api.md).
 *
 * @param simulateDelayMs sleep before charging (PAYMENT_SIMULATE_DELAY_MS, default 0)
 * @param failureRate     share of charges that are declined, 0.0-1.0 (PAYMENT_FAILURE_RATE, default 0.2)
 */
@ConfigurationProperties(prefix = "payment")
public record PaymentSimulationProperties(long simulateDelayMs, double failureRate) {

    public PaymentSimulationProperties {
        if (simulateDelayMs < 0) {
            throw new IllegalArgumentException("payment.simulate-delay-ms must be >= 0");
        }
        if (failureRate < 0.0 || failureRate > 1.0) {
            throw new IllegalArgumentException("payment.failure-rate must be between 0.0 and 1.0");
        }
    }
}
