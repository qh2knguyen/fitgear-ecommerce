package com.ecommerce.order.infrastructure.resilience;

import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.event.CircuitBreakerOnStateTransitionEvent;
import io.github.resilience4j.core.registry.EntryAddedEvent;
import io.github.resilience4j.core.registry.EntryRemovedEvent;
import io.github.resilience4j.core.registry.EntryReplacedEvent;
import io.github.resilience4j.core.registry.RegistryEventConsumer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * Logs every state change of every circuit breaker, one line each, e.g.
 * {@code [CB] paymentService CLOSED -> OPEN (failure rate 60.0% of 10 calls)}.
 * The Resilience4j auto-configuration hands each breaker of the registry to this bean when it is created.
 * Search the log for {@value #MARKER} to get the timeline (docs/circuit-breaker.md).
 */
@Component
public class CircuitBreakerTransitionLogger implements RegistryEventConsumer<CircuitBreaker> {

    static final String MARKER = "[CB]";

    private static final Logger log = LoggerFactory.getLogger(CircuitBreakerTransitionLogger.class);

    @Override
    public void onEntryAddedEvent(EntryAddedEvent<CircuitBreaker> event) {
        subscribe(event.getAddedEntry());
    }

    @Override
    public void onEntryRemovedEvent(EntryRemovedEvent<CircuitBreaker> event) {
        // Nothing to undo: the removed breaker's publisher goes away with it.
    }

    @Override
    public void onEntryReplacedEvent(EntryReplacedEvent<CircuitBreaker> event) {
        subscribe(event.getNewEntry());
    }

    private void subscribe(CircuitBreaker breaker) {
        breaker.getEventPublisher().onStateTransition(event -> logTransition(breaker, event));
    }

    void logTransition(CircuitBreaker breaker, CircuitBreakerOnStateTransitionEvent event) {
        CircuitBreaker.State from = event.getStateTransition().getFromState();
        CircuitBreaker.State to = event.getStateTransition().getToState();
        if (to == CircuitBreaker.State.OPEN) {
            // OPEN keeps the measurements of the state it came from: they say why the breaker opened.
            CircuitBreaker.Metrics m = breaker.getMetrics();
            log.warn("{} {} {} -> {} (failure rate {}% of {} calls, slow calls {}%): calls short-circuited to the "
                            + "fallback for {}", MARKER, event.getCircuitBreakerName(), from, to, m.getFailureRate(),
                    m.getNumberOfBufferedCalls(), m.getSlowCallRate(),
                    breaker.getCircuitBreakerConfig().getWaitIntervalFunctionInOpenState().apply(1) + " ms");
        } else {
            log.info("{} {} {} -> {}", MARKER, event.getCircuitBreakerName(), from, to);
        }
    }
}
