package com.ecommerce.payment.domain.model;

import com.ecommerce.payment.domain.exception.InvalidPaymentStateException;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

/**
 * Payment aggregate: the result of charging one order (at most one payment per order). Pure Java: no JPA
 * or web annotations.
 */
public class Payment {

    /** Reason stored on a CANCELLED payment. */
    public static final String CANCELLED_BEFORE_CHARGE = "Order cancelled before payment";

    private final UUID id;
    private final UUID orderId;
    private final UUID userId;
    private final BigDecimal amount;
    private final PaymentMethod method;
    private final Instant createdAt;
    private PaymentStatus status;
    private String failureReason;
    private Instant updatedAt;

    private Payment(UUID id, UUID orderId, UUID userId, BigDecimal amount, PaymentMethod method,
                    PaymentStatus status, String failureReason, Instant createdAt, Instant updatedAt) {
        this.id = Objects.requireNonNull(id, "id");
        this.orderId = Objects.requireNonNull(orderId, "orderId");
        this.userId = Objects.requireNonNull(userId, "userId");
        this.amount = Objects.requireNonNull(amount, "amount");
        if (amount.signum() < 0) {
            throw new IllegalArgumentException("amount must not be negative");
        }
        this.method = Objects.requireNonNull(method, "method");
        this.status = Objects.requireNonNull(status, "status");
        this.failureReason = failureReason;
        this.createdAt = Objects.requireNonNull(createdAt, "createdAt");
        this.updatedAt = Objects.requireNonNull(updatedAt, "updatedAt");
    }

    /** The order was charged. */
    public static Payment succeeded(UUID orderId, UUID userId, BigDecimal amount, PaymentMethod method,
                                    Instant now) {
        return new Payment(UUID.randomUUID(), orderId, userId, amount, method, PaymentStatus.SUCCESS, null, now,
                now);
    }

    /** The charge was declined. */
    public static Payment failed(UUID orderId, UUID userId, BigDecimal amount, PaymentMethod method,
                                 String reason, Instant now) {
        if (reason == null || reason.isBlank()) {
            throw new IllegalArgumentException("A failed payment needs a reason");
        }
        return new Payment(UUID.randomUUID(), orderId, userId, amount, method, PaymentStatus.FAILED, reason, now,
                now);
    }

    /**
     * The order was cancelled before Payment charged it (order.cancelled arrived first). Recording it takes
     * the order's single payment slot (UNIQUE(order_id)), so a late order.created is never charged.
     */
    public static Payment cancelledBeforeCharge(UUID orderId, UUID userId, BigDecimal amount, PaymentMethod method,
                                                Instant now) {
        return new Payment(UUID.randomUUID(), orderId, userId, amount, method, PaymentStatus.CANCELLED,
                CANCELLED_BEFORE_CHARGE, now, now);
    }

    /** Rebuilds a payment loaded from storage. */
    public static Payment restore(UUID id, UUID orderId, UUID userId, BigDecimal amount, PaymentMethod method,
                                  PaymentStatus status, String failureReason, Instant createdAt, Instant updatedAt) {
        return new Payment(id, orderId, userId, amount, method, status, failureReason, createdAt, updatedAt);
    }

    /**
     * Gives the money back: compensation when a paid order is cancelled.
     *
     * @throws InvalidPaymentStateException unless the payment is SUCCESS
     */
    public void refund(Instant now) {
        if (status != PaymentStatus.SUCCESS) {
            throw new InvalidPaymentStateException(orderId, status, PaymentStatus.REFUNDED);
        }
        this.status = PaymentStatus.REFUNDED;
        this.updatedAt = Objects.requireNonNull(now, "now");
    }

    /** The customer who placed the order sees it; an admin sees every payment. */
    public boolean isVisibleTo(UUID requesterId, boolean admin) {
        return admin || userId.equals(requesterId);
    }

    public UUID getId() {
        return id;
    }

    public UUID getOrderId() {
        return orderId;
    }

    public UUID getUserId() {
        return userId;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public PaymentMethod getMethod() {
        return method;
    }

    public PaymentStatus getStatus() {
        return status;
    }

    public String getFailureReason() {
        return failureReason;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
