package com.ecommerce.order.application.port;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/** Payment of an order as Payment service reports it. {@code status}: SUCCESS, FAILED, REFUNDED, CANCELLED. */
public record PaymentInfo(UUID paymentId, String status, BigDecimal amount, String method, String failureReason,
                          Instant processedAt) {
}
