package com.ecommerce.payment.api.dto;

import com.ecommerce.payment.application.usecase.PaymentView;
import com.ecommerce.payment.domain.model.PaymentMethod;
import com.ecommerce.payment.domain.model.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/** Body of GET /payments/order/{orderId} (docs/api.md). */
public record PaymentResponse(UUID paymentId, UUID orderId, BigDecimal amount, PaymentMethod method,
                              PaymentStatus status, String failureReason, Instant createdAt, Instant updatedAt) {

    public static PaymentResponse from(PaymentView v) {
        return new PaymentResponse(v.paymentId(), v.orderId(), v.amount(), v.method(), v.status(),
                v.failureReason(), v.createdAt(), v.updatedAt());
    }
}
