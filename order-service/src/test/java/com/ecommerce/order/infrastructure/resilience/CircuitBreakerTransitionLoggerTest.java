package com.ecommerce.order.infrastructure.resilience;

import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerConfig;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

import java.io.IOException;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Drives a breaker with the M4 numbers through CLOSED -> OPEN -> HALF_OPEN -> CLOSED and checks one
 * [CB] line per transition.
 */
@ExtendWith(OutputCaptureExtension.class)
class CircuitBreakerTransitionLoggerTest {

    @Test
    void logsEveryTransition(CapturedOutput output) {
        CircuitBreakerConfig config = CircuitBreakerConfig.custom()
                .slidingWindowSize(10)
                .minimumNumberOfCalls(5)
                .failureRateThreshold(50)
                .waitDurationInOpenState(Duration.ofSeconds(10))
                .permittedNumberOfCallsInHalfOpenState(3)
                .build();
        CircuitBreakerRegistry registry = CircuitBreakerRegistry.of(Map.of("default", config),
                new CircuitBreakerTransitionLogger());
        CircuitBreaker breaker = registry.circuitBreaker("paymentService");

        for (int i = 0; i < 5; i++) {
            breaker.onError(100, TimeUnit.MILLISECONDS, new IOException("timeout"));
        }
        breaker.transitionToHalfOpenState();
        for (int i = 0; i < 3; i++) {
            breaker.onSuccess(10, TimeUnit.MILLISECONDS);
        }

        assertThat(breaker.getState()).isEqualTo(CircuitBreaker.State.CLOSED);
        List<String> lines = output.getOut().lines().filter(l -> l.contains("[CB]")).toList();
        assertThat(lines).hasSize(3);
        assertThat(lines.get(0)).contains("WARN", "paymentService CLOSED -> OPEN", "failure rate 100.0% of 5 calls");
        assertThat(lines.get(1)).contains("INFO", "paymentService OPEN -> HALF_OPEN");
        assertThat(lines.get(2)).contains("INFO", "paymentService HALF_OPEN -> CLOSED");
    }
}
