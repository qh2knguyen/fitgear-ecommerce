package com.ecommerce.order.application.port;

/** Outcome of asking Payment about an order. */
public sealed interface PaymentLookup {

    /** Payment has processed the order. */
    record Found(PaymentInfo payment) implements PaymentLookup {
    }

    /** Payment answered 404: it has not processed the order yet (order still PENDING). */
    record NotYetProcessed() implements PaymentLookup {
    }

    /** Payment could not be asked (circuit open, timeout, error): the circuit breaker fallback. */
    record Unavailable(String message) implements PaymentLookup {
    }
}
