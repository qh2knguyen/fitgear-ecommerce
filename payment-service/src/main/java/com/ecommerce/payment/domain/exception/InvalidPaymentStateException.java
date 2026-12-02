package com.ecommerce.payment.domain.exception;

import com.ecommerce.payment.domain.model.PaymentStatus;

import java.util.UUID;

public class InvalidPaymentStateException extends RuntimeException {

    public InvalidPaymentStateException(UUID orderId, PaymentStatus current, PaymentStatus target) {
        super("Payment of order " + orderId + " is " + current + " and cannot become " + target);
    }
}
