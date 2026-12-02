package com.ecommerce.order.domain.event;

import com.ecommerce.order.domain.model.Order;
import com.ecommerce.order.domain.model.PaymentMethod;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/** Topic order.created (docs/events.md): asks Payment to charge the order. */
public record OrderCreatedEvent(UUID eventId, Instant occurredAt, UUID orderId, UUID userId, BigDecimal amount,
                                PaymentMethod paymentMethod) {

    public static OrderCreatedEvent of(Order order, Instant now) {
        return new OrderCreatedEvent(UUID.randomUUID(), now, order.getId(), order.getUserId(),
                order.getTotalAmount(), order.getPaymentMethod());
    }
}
