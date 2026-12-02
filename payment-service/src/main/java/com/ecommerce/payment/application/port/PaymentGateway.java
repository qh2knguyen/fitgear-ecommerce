package com.ecommerce.payment.application.port;

import com.ecommerce.payment.domain.model.PaymentMethod;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Charges money. Simulated in this project (infrastructure.gateway.SimulatedPaymentGateway): delay and
 * decline rate come from configuration, so demos need no code change.
 */
public interface PaymentGateway {

    ChargeResult charge(UUID orderId, BigDecimal amount, PaymentMethod method);

    record ChargeResult(boolean approved, String declineReason) {

        public static ChargeResult approve() {
            return new ChargeResult(true, null);
        }

        public static ChargeResult decline(String reason) {
            return new ChargeResult(false, reason);
        }
    }
}
