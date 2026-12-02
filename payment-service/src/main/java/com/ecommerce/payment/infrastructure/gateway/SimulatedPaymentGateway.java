package com.ecommerce.payment.infrastructure.gateway;

import com.ecommerce.payment.application.port.PaymentGateway;
import com.ecommerce.payment.domain.model.PaymentMethod;
import com.ecommerce.payment.infrastructure.config.PaymentSimulationProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import java.util.function.DoubleSupplier;

/**
 * Fake payment provider: waits {@code payment.simulate-delay-ms}, then declines a share
 * {@code payment.failure-rate} of charges at random.
 */
@Component
public class SimulatedPaymentGateway implements PaymentGateway {

    private static final Logger log = LoggerFactory.getLogger(SimulatedPaymentGateway.class);

    private final PaymentSimulationProperties properties;
    private final DoubleSupplier random;

    @Autowired
    public SimulatedPaymentGateway(PaymentSimulationProperties properties) {
        this(properties, () -> ThreadLocalRandom.current().nextDouble());
    }

    /** @param random values in [0, 1); a value below the failure rate declines the charge */
    SimulatedPaymentGateway(PaymentSimulationProperties properties, DoubleSupplier random) {
        this.properties = properties;
        this.random = random;
    }

    @Override
    public ChargeResult charge(UUID orderId, BigDecimal amount, PaymentMethod method) {
        sleep(properties.simulateDelayMs());
        if (random.getAsDouble() < properties.failureRate()) {
            String reason = declineReason(method);
            log.info("Simulated charge DECLINED: order {} amount {} {} ({})", orderId, amount, method, reason);
            return ChargeResult.decline(reason);
        }
        log.info("Simulated charge APPROVED: order {} amount {} {}", orderId, amount, method);
        return ChargeResult.approve();
    }

    static String declineReason(PaymentMethod method) {
        return switch (method) {
            case CREDIT_CARD -> "Card declined (simulated)";
            case E_WALLET -> "Insufficient wallet balance (simulated)";
            case BANK_TRANSFER -> "Bank transfer rejected (simulated)";
        };
    }

    private static void sleep(long millis) {
        if (millis <= 0) {
            return;
        }
        try {
            Thread.sleep(millis);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
