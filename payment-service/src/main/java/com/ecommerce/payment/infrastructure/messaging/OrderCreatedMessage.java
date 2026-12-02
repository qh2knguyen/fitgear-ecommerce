package com.ecommerce.payment.infrastructure.messaging;

import com.ecommerce.payment.domain.model.PaymentMethod;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/** order.created as Payment reads it (docs/events.md). Payment keeps its own copy of the contract. */
public record OrderCreatedMessage(UUID eventId, Instant occurredAt, UUID orderId, UUID userId, BigDecimal amount,
                                  PaymentMethod paymentMethod) {
}
