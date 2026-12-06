package com.ecommerce.order.application.command;

import com.ecommerce.order.domain.model.Order;
import com.ecommerce.order.domain.model.OrderItem;
import com.ecommerce.order.domain.model.OrderStatus;
import com.ecommerce.order.domain.model.PaymentMethod;
import com.ecommerce.order.domain.repository.OrderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PaymentResultCommandHandlerTest {

    private static final Instant NOW = Instant.parse("2026-12-09T10:00:05Z");

    @Mock
    private OrderRepository orderRepository;

    private PaymentResultCommandHandler handler;
    private Order order;

    @BeforeEach
    void setUp() {
        handler = new PaymentResultCommandHandler(orderRepository, Clock.fixed(NOW, ZoneOffset.UTC));
        order = Order.place(UUID.randomUUID(), List.of(new OrderItem(UUID.randomUUID(), "Bình nước thể thao", null, BigDecimal.TEN, 1)),
                PaymentMethod.CREDIT_CARD, Instant.parse("2026-12-09T10:00:00Z"));
    }

    @Test
    void succeededMovesPendingOrderToPaid() {
        when(orderRepository.findById(order.getId())).thenReturn(Optional.of(order));

        boolean applied = handler.handle(new MarkOrderPaidCommand(order.getId(), UUID.randomUUID()));

        assertThat(applied).isTrue();
        assertThat(order.getStatus()).isEqualTo(OrderStatus.PAID);
        assertThat(order.getUpdatedAt()).isEqualTo(NOW);
        verify(orderRepository).save(order);
    }

    @Test
    void failedMovesPendingOrderToFailedWithReason() {
        when(orderRepository.findById(order.getId())).thenReturn(Optional.of(order));

        boolean applied = handler.handle(new MarkOrderFailedCommand(order.getId(), "Card declined (simulated)"));

        assertThat(applied).isTrue();
        assertThat(order.getStatus()).isEqualTo(OrderStatus.FAILED);
        assertThat(order.getFailureReason()).isEqualTo("Card declined (simulated)");
        verify(orderRepository).save(order);
    }

    @Test
    void duplicateSucceededEventIsIgnored() {
        order.markPaid(Instant.parse("2026-12-09T10:00:02Z"));
        when(orderRepository.findById(order.getId())).thenReturn(Optional.of(order));

        boolean applied = handler.handle(new MarkOrderPaidCommand(order.getId(), UUID.randomUUID()));

        assertThat(applied).isFalse();
        assertThat(order.getUpdatedAt()).isEqualTo(Instant.parse("2026-12-09T10:00:02Z"));
        verify(orderRepository, never()).save(any());
    }

    @Test
    void resultArrivingAfterCancelIsIgnored() {
        order.cancel("Đổi ý", Instant.parse("2026-12-09T10:00:01Z"));
        when(orderRepository.findById(order.getId())).thenReturn(Optional.of(order));

        assertThat(handler.handle(new MarkOrderPaidCommand(order.getId(), UUID.randomUUID()))).isFalse();
        assertThat(handler.handle(new MarkOrderFailedCommand(order.getId(), "late"))).isFalse();

        assertThat(order.getStatus()).isEqualTo(OrderStatus.CANCELLED);
        verify(orderRepository, never()).save(any());
    }

    @Test
    void unknownOrderIsIgnored() {
        UUID id = UUID.randomUUID();
        when(orderRepository.findById(id)).thenReturn(Optional.empty());

        assertThat(handler.handle(new MarkOrderPaidCommand(id, UUID.randomUUID()))).isFalse();
        verify(orderRepository, never()).save(any());
    }

    @Test
    void blankFailureReasonGetsDefault() {
        assertThat(new MarkOrderFailedCommand(UUID.randomUUID(), " ").reason()).isEqualTo("Payment failed");
    }
}
