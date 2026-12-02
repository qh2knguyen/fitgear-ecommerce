package com.ecommerce.payment.domain.event;

import com.ecommerce.payment.domain.model.Payment;

import java.time.Instant;
import java.util.UUID;

/** Topic payment.succeeded (docs/events.md): Order moves PENDING -> PAID. */
public record PaymentSucceededEvent(UUID eventId, Instant occurredAt, UUID orderId, UUID paymentId) {

    public static PaymentSucceededEvent of(Payment payment, Instant now) {
        return new PaymentSucceededEvent(UUID.randomUUID(), now, payment.getOrderId(), payment.getId());
    }
}
