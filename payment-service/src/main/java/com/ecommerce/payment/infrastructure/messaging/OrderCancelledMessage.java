package com.ecommerce.payment.infrastructure.messaging;

import com.ecommerce.payment.domain.model.PaymentMethod;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * order.cancelled as Payment reads it (docs/events.md). {@code previousStatus} is only logged: what to do is
 * decided from Payment's own record.
 */
public record OrderCancelledMessage(UUID eventId, Instant occurredAt, UUID orderId, UUID userId, BigDecimal amount,
                                    PaymentMethod paymentMethod, String previousStatus, String reason) {
}
