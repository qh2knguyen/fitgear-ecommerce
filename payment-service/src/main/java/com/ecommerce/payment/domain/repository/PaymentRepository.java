package com.ecommerce.payment.domain.repository;

import com.ecommerce.payment.domain.model.Payment;

import java.util.Optional;
import java.util.UUID;

/** Port to payment storage (one payment per order, UNIQUE(order_id)). JPA in infrastructure.persistence. */
public interface PaymentRepository {

    Optional<Payment> findByOrderId(UUID orderId);

    /** @throws com.ecommerce.payment.domain.exception.DuplicatePaymentException the order already has another payment */
    Payment save(Payment payment);
}
