package com.ecommerce.payment.domain.exception;

import java.util.UUID;

/** No payment for the order yet: it has not been processed. */
public class PaymentNotFoundException extends RuntimeException {

    public PaymentNotFoundException(UUID orderId) {
        super("No payment for order " + orderId + " yet");
    }
}
