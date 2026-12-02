package com.ecommerce.payment.application.usecase;

import com.ecommerce.payment.domain.model.Payment;
import com.ecommerce.payment.domain.model.PaymentMethod;
import com.ecommerce.payment.domain.model.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/** What use cases return about a payment. */
public record PaymentView(UUID paymentId, UUID orderId, UUID userId, BigDecimal amount, PaymentMethod method,
                          PaymentStatus status, String failureReason, Instant createdAt, Instant updatedAt) {

    public static PaymentView from(Payment p) {
        return new PaymentView(p.getId(), p.getOrderId(), p.getUserId(), p.getAmount(), p.getMethod(),
                p.getStatus(), p.getFailureReason(), p.getCreatedAt(), p.getUpdatedAt());
    }
}
