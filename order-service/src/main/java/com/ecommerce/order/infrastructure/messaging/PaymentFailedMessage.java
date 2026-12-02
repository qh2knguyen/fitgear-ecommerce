package com.ecommerce.order.infrastructure.messaging;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

/** payment.failed as Order reads it (docs/events.md). Order keeps its own copy of the contract. */
public record PaymentFailedMessage(UUID eventId, Instant occurredAt, UUID orderId, String reason) {

    public PaymentFailedMessage {
        Objects.requireNonNull(orderId, "orderId");
    }
}
