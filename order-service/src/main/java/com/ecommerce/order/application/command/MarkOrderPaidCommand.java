package com.ecommerce.order.application.command;

import java.util.Objects;
import java.util.UUID;

/** Saga step: Payment charged the order (payment.succeeded). */
public record MarkOrderPaidCommand(UUID orderId, UUID paymentId) {

    public MarkOrderPaidCommand {
        Objects.requireNonNull(orderId, "orderId");
    }
}
