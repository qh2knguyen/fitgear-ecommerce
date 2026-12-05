package com.ecommerce.payment.infrastructure.simulation;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.atomic.AtomicReference;

/**
 * Holds the fault currently simulated on {@code GET /payments/order/{orderId}}. Thread-safe; a fault
 * activated with a duration switches itself back to NONE when the duration is over, so a load test
 * can show the breaker closing again without anyone touching Payment.
 */
public class QueryFaultSimulator {

    private static final Logger log = LoggerFactory.getLogger(QueryFaultSimulator.class);

    /**
     * @param until end of the fault, or null when it lasts until changed
     */
    public record Fault(QueryFaultMode mode, long delayMs, Instant until) {

        boolean expiredAt(Instant now) {
            return until != null && !now.isBefore(until);
        }
    }

    private final AtomicReference<Fault> fault;
    private final long defaultDelayMs;
    private final Clock clock;

    public QueryFaultSimulator(QueryFaultProperties properties, Clock clock) {
        this.defaultDelayMs = properties.delayMs();
        this.clock = clock;
        this.fault = new AtomicReference<>(new Fault(properties.mode(), properties.delayMs(), null));
        if (properties.mode() != QueryFaultMode.NONE) {
            log.warn("Query fault {} active from startup (delay {} ms)", properties.mode(), properties.delayMs());
        }
    }

    /** The fault to apply now; an expired one is replaced by NONE (logged once). */
    public Fault current() {
        Fault f = fault.get();
        if (f.expiredAt(clock.instant())) {
            Fault none = new Fault(QueryFaultMode.NONE, defaultDelayMs, null);
            if (fault.compareAndSet(f, none)) {
                log.warn("Query fault {} ended (duration over): back to NONE", f.mode());
            }
            return none;
        }
        return f;
    }

    /**
     * @param delayMs  sleep of SLOW, null keeps the configured default
     * @param duration how long the fault lasts, null until changed again
     */
    public Fault activate(QueryFaultMode mode, Long delayMs, Duration duration) {
        long delay = delayMs == null ? defaultDelayMs : delayMs;
        Instant until = duration == null || mode == QueryFaultMode.NONE ? null : clock.instant().plus(duration);
        Fault f = new Fault(mode, delay, until);
        fault.set(f);
        log.warn("Query fault set to {} (delay {} ms, until {})", mode, delay, until == null ? "changed" : until);
        return f;
    }
}
