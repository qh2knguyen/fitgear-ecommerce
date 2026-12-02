package com.ecommerce.payment.infrastructure.gateway;

import com.ecommerce.payment.application.port.PaymentGateway.ChargeResult;
import com.ecommerce.payment.domain.model.PaymentMethod;
import com.ecommerce.payment.infrastructure.config.PaymentSimulationProperties;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class SimulatedPaymentGatewayTest {

    @Test
    void declinesWhenRandomFallsUnderFailureRate() {
        var gateway = new SimulatedPaymentGateway(new PaymentSimulationProperties(0, 0.2), () -> 0.1);

        ChargeResult result = gateway.charge(UUID.randomUUID(), BigDecimal.TEN, PaymentMethod.CREDIT_CARD);

        assertThat(result.approved()).isFalse();
        assertThat(result.declineReason()).isEqualTo("Card declined (simulated)");
    }

    @Test
    void approvesOtherwise() {
        var gateway = new SimulatedPaymentGateway(new PaymentSimulationProperties(0, 0.2), () -> 0.2);

        assertThat(gateway.charge(UUID.randomUUID(), BigDecimal.TEN, PaymentMethod.E_WALLET).approved()).isTrue();
    }

    @Test
    void failureRateZeroAlwaysApprovesAndOneAlwaysDeclines() {
        var never = new SimulatedPaymentGateway(new PaymentSimulationProperties(0, 0.0), () -> 0.0);
        var always = new SimulatedPaymentGateway(new PaymentSimulationProperties(0, 1.0), () -> 0.999);

        assertThat(never.charge(UUID.randomUUID(), BigDecimal.ONE, PaymentMethod.BANK_TRANSFER).approved()).isTrue();
        assertThat(always.charge(UUID.randomUUID(), BigDecimal.ONE, PaymentMethod.BANK_TRANSFER).approved()).isFalse();
    }

    @Test
    void waitsTheConfiguredDelay() {
        var gateway = new SimulatedPaymentGateway(new PaymentSimulationProperties(200, 0.0), () -> 0.5);

        long start = System.nanoTime();
        gateway.charge(UUID.randomUUID(), BigDecimal.ONE, PaymentMethod.E_WALLET);

        assertThat((System.nanoTime() - start) / 1_000_000).isGreaterThanOrEqualTo(190);
    }

    @Test
    void rejectsFailureRateOutsideZeroToOne() {
        assertThatThrownBy(() -> new PaymentSimulationProperties(0, 1.5)).isInstanceOf(IllegalArgumentException.class);
    }
}
