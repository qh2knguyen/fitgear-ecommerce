package com.ecommerce.payment.domain.model;

/**
 * SUCCESS and FAILED are the outcome of processing an order (order.created); SUCCESS -> REFUNDED when a paid
 * order is cancelled (Saga compensation, order.cancelled); CANCELLED when the order was cancelled before it
 * was charged.
 */
public enum PaymentStatus {
    SUCCESS,
    FAILED,
    REFUNDED,
    CANCELLED
}
