package com.ecommerce.payment.domain.model;

/**
 * SUCCESS and FAILED are the outcome of processing an order; SUCCESS -> REFUNDED when a paid order is
 * cancelled (Saga compensation, M3); CANCELLED when the order was cancelled before it was charged (M3).
 */
public enum PaymentStatus {
    SUCCESS,
    FAILED,
    REFUNDED,
    CANCELLED
}
