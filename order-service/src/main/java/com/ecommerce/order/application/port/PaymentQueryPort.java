package com.ecommerce.order.application.port;

import java.util.UUID;

/**
 * Reads the payment of an order from Payment service (Feign GET /payments/order/{orderId}, circuit breaker
 * paymentService). Never throws for an outage: returns {@link PaymentLookup.Unavailable} instead, so the
 * order detail still loads.
 */
public interface PaymentQueryPort {

    PaymentLookup findByOrderId(UUID orderId);
}
