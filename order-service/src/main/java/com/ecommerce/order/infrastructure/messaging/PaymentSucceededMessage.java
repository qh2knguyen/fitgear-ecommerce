package com.ecommerce.order.infrastructure.messaging;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

/** payment.succeeded as Order reads it (docs/events.md). Order keeps its own copy of the contract. */
public record PaymentSucceededMessage(UUID eventId, Instant occurredAt, UUID orderId, UUID paymentId) {

    public PaymentSucceededMessage {
        Objects.requireNonNull(orderId, "orderId");
    }
}
