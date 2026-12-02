package com.ecommerce.payment.application.usecase;

import com.ecommerce.payment.domain.exception.PaymentAccessDeniedException;
import com.ecommerce.payment.domain.exception.PaymentNotFoundException;
import com.ecommerce.payment.domain.model.Payment;
import com.ecommerce.payment.domain.model.PaymentMethod;
import com.ecommerce.payment.domain.repository.PaymentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GetPaymentByOrderUseCaseTest {

    @Mock
    private PaymentRepository paymentRepository;

    private GetPaymentByOrderUseCase useCase;
    private final UUID ownerId = UUID.randomUUID();
    private Payment payment;

    @BeforeEach
    void setUp() {
        useCase = new GetPaymentByOrderUseCase(paymentRepository);
        payment = Payment.succeeded(UUID.randomUUID(), ownerId, BigDecimal.TEN, PaymentMethod.E_WALLET,
                Instant.parse("2026-12-04T09:00:00Z"));
    }

    @Test
    void ownerAndAdminSeeThePayment() {
        when(paymentRepository.findByOrderId(payment.getOrderId())).thenReturn(Optional.of(payment));

        assertThat(useCase.execute(payment.getOrderId(), ownerId, false).paymentId()).isEqualTo(payment.getId());
        assertThat(useCase.execute(payment.getOrderId(), UUID.randomUUID(), true).paymentId())
                .isEqualTo(payment.getId());
    }

    @Test
    void otherCustomerIsDenied() {
        when(paymentRepository.findByOrderId(payment.getOrderId())).thenReturn(Optional.of(payment));

        assertThatThrownBy(() -> useCase.execute(payment.getOrderId(), UUID.randomUUID(), false))
                .isInstanceOf(PaymentAccessDeniedException.class);
    }

    @Test
    void unprocessedOrderGivesNotFound() {
        UUID orderId = UUID.randomUUID();
        when(paymentRepository.findByOrderId(orderId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> useCase.execute(orderId, ownerId, false))
                .isInstanceOf(PaymentNotFoundException.class);
    }
}
