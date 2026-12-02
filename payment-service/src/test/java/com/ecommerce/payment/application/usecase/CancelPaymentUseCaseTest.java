package com.ecommerce.payment.application.usecase;

import com.ecommerce.payment.application.usecase.CancelPaymentUseCase.Outcome;
import com.ecommerce.payment.domain.exception.DuplicatePaymentException;
import com.ecommerce.payment.domain.model.Payment;
import com.ecommerce.payment.domain.model.PaymentMethod;
import com.ecommerce.payment.domain.model.PaymentStatus;
import com.ecommerce.payment.domain.repository.PaymentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CancelPaymentUseCaseTest {

    private static final Instant T0 = Instant.parse("2026-12-09T10:00:00Z");
    private static final Instant NOW = Instant.parse("2026-12-09T10:05:00Z");

    @Mock
    private PaymentRepository paymentRepository;

    private CancelPaymentUseCase useCase;
    private final UUID orderId = UUID.randomUUID();
    private final UUID userId = UUID.randomUUID();
    private final BigDecimal amount = new BigDecimal("2580000");
    private CancelPaymentUseCase.Command command;

    @BeforeEach
    void setUp() {
        useCase = new CancelPaymentUseCase(paymentRepository, Clock.fixed(NOW, ZoneOffset.UTC));
        command = new CancelPaymentUseCase.Command(orderId, userId, amount, PaymentMethod.CREDIT_CARD);
    }

    @Test
    void successfulPaymentIsRefunded() {
        Payment paid = Payment.succeeded(orderId, userId, amount, PaymentMethod.CREDIT_CARD, T0);
        when(paymentRepository.findByOrderId(orderId)).thenReturn(Optional.of(paid));

        assertThat(useCase.execute(command)).isEqualTo(Outcome.REFUNDED);

        assertThat(paid.getStatus()).isEqualTo(PaymentStatus.REFUNDED);
        assertThat(paid.getUpdatedAt()).isEqualTo(NOW);
        verify(paymentRepository).save(paid);
    }

    @Test
    void orderNotChargedYetIsRecordedAsCancelled() {
        when(paymentRepository.findByOrderId(orderId)).thenReturn(Optional.empty());

        assertThat(useCase.execute(command)).isEqualTo(Outcome.CANCELLED_BEFORE_CHARGE);

        var saved = ArgumentCaptor.forClass(Payment.class);
        verify(paymentRepository).save(saved.capture());
        assertThat(saved.getValue().getStatus()).isEqualTo(PaymentStatus.CANCELLED);
        assertThat(saved.getValue().getOrderId()).isEqualTo(orderId);
        assertThat(saved.getValue().getAmount()).isEqualByComparingTo(amount);
    }

    @Test
    void failedPaymentHasNothingToRefund() {
        Payment failed = Payment.failed(orderId, userId, amount, PaymentMethod.CREDIT_CARD, "Card declined", T0);
        when(paymentRepository.findByOrderId(orderId)).thenReturn(Optional.of(failed));

        assertThat(useCase.execute(command)).isEqualTo(Outcome.NOTHING_TO_DO);
        verify(paymentRepository, never()).save(any());
    }

    @Test
    void duplicateCancelEventIsHarmless() {
        Payment refunded = Payment.succeeded(orderId, userId, amount, PaymentMethod.CREDIT_CARD, T0);
        refunded.refund(T0);
        when(paymentRepository.findByOrderId(orderId)).thenReturn(Optional.of(refunded));

        assertThat(useCase.execute(command)).isEqualTo(Outcome.NOTHING_TO_DO);
        verify(paymentRepository, never()).save(any());
    }

    @Test
    void paymentStoredWhileCancellingIsRefunded() {
        Payment paid = Payment.succeeded(orderId, userId, amount, PaymentMethod.CREDIT_CARD, T0);
        when(paymentRepository.findByOrderId(orderId)).thenReturn(Optional.empty(), Optional.of(paid));
        when(paymentRepository.save(any()))
                .thenThrow(new DuplicatePaymentException(orderId, null))
                .thenAnswer(inv -> inv.getArgument(0));

        assertThat(useCase.execute(command)).isEqualTo(Outcome.REFUNDED);
        assertThat(paid.getStatus()).isEqualTo(PaymentStatus.REFUNDED);
    }
}
