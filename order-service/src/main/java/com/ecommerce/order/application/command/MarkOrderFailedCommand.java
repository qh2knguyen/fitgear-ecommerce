package com.ecommerce.order.application.command;

import java.util.Objects;
import java.util.UUID;

/** Saga step: Payment declined the order (payment.failed). */
public record MarkOrderFailedCommand(UUID orderId, String reason) {

    public MarkOrderFailedCommand {
        Objects.requireNonNull(orderId, "orderId");
        reason = reason == null || reason.isBlank() ? "Payment failed" : reason;
    }
}
