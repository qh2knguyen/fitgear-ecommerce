package com.ecommerce.payment.domain.model;

import com.ecommerce.payment.domain.exception.InvalidPaymentStateException;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PaymentTest {

    private static final Instant T0 = Instant.parse("2026-12-04T09:00:00Z");
    private static final Instant T1 = Instant.parse("2026-12-04T10:00:00Z");

    private final UUID orderId = UUID.randomUUID();
    private final UUID userId = UUID.randomUUID();
    private final BigDecimal amount = new BigDecimal("2580000");

    @Test
    void successfulPaymentCanBeRefunded() {
        Payment payment = Payment.succeeded(orderId, userId, amount, PaymentMethod.CREDIT_CARD, T0);
        assertThat(payment.getStatus()).isEqualTo(PaymentStatus.SUCCESS);

        payment.refund(T1);

        assertThat(payment.getStatus()).isEqualTo(PaymentStatus.REFUNDED);
        assertThat(payment.getUpdatedAt()).isEqualTo(T1);
        assertThat(payment.getCreatedAt()).isEqualTo(T0);
    }

    @Test
    void failedPaymentKeepsReasonAndCannotBeRefunded() {
        Payment payment = Payment.failed(orderId, userId, amount, PaymentMethod.E_WALLET, "Insufficient balance", T0);

        assertThat(payment.getFailureReason()).isEqualTo("Insufficient balance");
        assertThatThrownBy(() -> payment.refund(T1)).isInstanceOf(InvalidPaymentStateException.class);
        assertThat(payment.getStatus()).isEqualTo(PaymentStatus.FAILED);
    }

    @Test
    void failedPaymentNeedsReason() {
        assertThatThrownBy(() -> Payment.failed(orderId, userId, amount, PaymentMethod.E_WALLET, " ", T0))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void refundTwiceIsRejected() {
        Payment payment = Payment.succeeded(orderId, userId, amount, PaymentMethod.CREDIT_CARD, T0);
        payment.refund(T1);

        assertThatThrownBy(() -> payment.refund(T1)).isInstanceOf(InvalidPaymentStateException.class);
    }

    @Test
    void cancelledBeforeChargeCannotBeRefunded() {
        Payment payment = Payment.cancelledBeforeCharge(orderId, userId, amount, PaymentMethod.BANK_TRANSFER, T0);

        assertThat(payment.getStatus()).isEqualTo(PaymentStatus.CANCELLED);
        assertThat(payment.getFailureReason()).isEqualTo(Payment.CANCELLED_BEFORE_CHARGE);
        assertThatThrownBy(() -> payment.refund(T1)).isInstanceOf(InvalidPaymentStateException.class);
    }

    @Test
    void visibleToOwnerAndAdminOnly() {
        Payment payment = Payment.succeeded(orderId, userId, amount, PaymentMethod.CREDIT_CARD, T0);

        assertThat(payment.isVisibleTo(userId, false)).isTrue();
        assertThat(payment.isVisibleTo(UUID.randomUUID(), false)).isFalse();
        assertThat(payment.isVisibleTo(UUID.randomUUID(), true)).isTrue();
    }
}
