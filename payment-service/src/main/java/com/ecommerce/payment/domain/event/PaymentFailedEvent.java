package com.ecommerce.payment.domain.event;

import com.ecommerce.payment.domain.model.Payment;

import java.time.Instant;
import java.util.UUID;

/** Topic payment.failed (docs/events.md): Order moves PENDING -> FAILED. */
public record PaymentFailedEvent(UUID eventId, Instant occurredAt, UUID orderId, String reason) {

    public static PaymentFailedEvent of(Payment payment, Instant now) {
        return new PaymentFailedEvent(UUID.randomUUID(), now, payment.getOrderId(), payment.getFailureReason());
    }
}
