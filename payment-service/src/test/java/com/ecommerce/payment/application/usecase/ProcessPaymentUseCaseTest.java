package com.ecommerce.payment.application.usecase;

import com.ecommerce.payment.application.port.PaymentGateway;
import com.ecommerce.payment.application.port.PaymentGateway.ChargeResult;
import com.ecommerce.payment.domain.model.Payment;
import com.ecommerce.payment.domain.model.PaymentMethod;
import com.ecommerce.payment.domain.model.PaymentStatus;
import com.ecommerce.payment.domain.repository.PaymentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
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
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProcessPaymentUseCaseTest {

    private static final Instant NOW = Instant.parse("2026-12-04T09:00:02Z");

    @Mock
    private PaymentRepository paymentRepository;
    @Mock
    private PaymentGateway paymentGateway;

    private ProcessPaymentUseCase useCase;
    private final UUID orderId = UUID.randomUUID();
    private final UUID userId = UUID.randomUUID();
    private final BigDecimal amount = new BigDecimal("2580000");
    private ProcessPaymentUseCase.Command command;

    @BeforeEach
    void setUp() {
        useCase = new ProcessPaymentUseCase(paymentRepository, paymentGateway, Clock.fixed(NOW, ZoneOffset.UTC));
        command = new ProcessPaymentUseCase.Command(orderId, userId, amount, PaymentMethod.CREDIT_CARD);
    }

    @Test
    void approvedChargeIsRecordedAsSuccess() {
        when(paymentRepository.findByOrderId(orderId)).thenReturn(Optional.empty());
        when(paymentGateway.charge(orderId, amount, PaymentMethod.CREDIT_CARD)).thenReturn(ChargeResult.approve());
        when(paymentRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        ProcessPaymentUseCase.Result result = useCase.execute(command);

        assertThat(result.alreadyProcessed()).isFalse();
        assertThat(result.payment().status()).isEqualTo(PaymentStatus.SUCCESS);
        assertThat(result.payment().orderId()).isEqualTo(orderId);
        assertThat(result.payment().amount()).isEqualByComparingTo(amount);
        assertThat(result.payment().createdAt()).isEqualTo(NOW);
    }

    @Test
    void declinedChargeIsRecordedAsFailedWithReason() {
        when(paymentRepository.findByOrderId(orderId)).thenReturn(Optional.empty());
        when(paymentGateway.charge(any(), any(), any())).thenReturn(ChargeResult.decline("Card declined (simulated)"));
        when(paymentRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        ProcessPaymentUseCase.Result result = useCase.execute(command);

        assertThat(result.payment().status()).isEqualTo(PaymentStatus.FAILED);
        assertThat(result.payment().failureReason()).isEqualTo("Card declined (simulated)");
    }

    @Test
    void secondDeliveryForSameOrderDoesNotChargeAgain() {
        Payment existing = Payment.succeeded(orderId, userId, amount, PaymentMethod.CREDIT_CARD,
                Instant.parse("2026-12-04T09:00:00Z"));
        when(paymentRepository.findByOrderId(orderId)).thenReturn(Optional.of(existing));

        ProcessPaymentUseCase.Result result = useCase.execute(command);

        assertThat(result.alreadyProcessed()).isTrue();
        assertThat(result.payment().paymentId()).isEqualTo(existing.getId());
        verifyNoInteractions(paymentGateway);
        verify(paymentRepository, never()).save(any());
    }
}
