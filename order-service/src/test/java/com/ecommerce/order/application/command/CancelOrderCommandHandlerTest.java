package com.ecommerce.order.application.command;

import com.ecommerce.order.application.Requester;
import com.ecommerce.order.application.port.OrderEventPublisher;
import com.ecommerce.order.application.view.OrderView;
import com.ecommerce.order.domain.event.OrderCancelledEvent;
import com.ecommerce.order.domain.exception.InvalidOrderStateException;
import com.ecommerce.order.domain.exception.OrderAccessDeniedException;
import com.ecommerce.order.domain.exception.OrderNotFoundException;
import com.ecommerce.order.domain.model.Order;
import com.ecommerce.order.domain.model.OrderItem;
import com.ecommerce.order.domain.model.OrderStatus;
import com.ecommerce.order.domain.model.PaymentMethod;
import com.ecommerce.order.domain.repository.OrderRepository;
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
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CancelOrderCommandHandlerTest {

    private static final Instant NOW = Instant.parse("2026-12-04T10:00:00Z");

    @Mock
    private OrderRepository orderRepository;
    @Mock
    private OrderEventPublisher eventPublisher;

    private CancelOrderCommandHandler handler;
    private final UUID ownerId = UUID.randomUUID();
    private Order order;

    @BeforeEach
    void setUp() {
        handler = new CancelOrderCommandHandler(orderRepository, eventPublisher, Clock.fixed(NOW, ZoneOffset.UTC));
        order = Order.place(ownerId, List.of(new OrderItem(UUID.randomUUID(), "Bình nước thể thao", null, BigDecimal.TEN, 1)),
                PaymentMethod.CREDIT_CARD, Instant.parse("2026-12-04T09:00:00Z"));
    }

    @Test
    void ownerCancelsPaidOrderAndEventAsksForRefund() {
        order.markPaid(Instant.parse("2026-12-04T09:01:00Z"));
        when(orderRepository.findById(order.getId())).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);

        OrderView view = handler.handle(new CancelOrderCommand(order.getId(), new Requester(ownerId, false), "Đổi ý"));

        assertThat(view.status()).isEqualTo(OrderStatus.CANCELLED);
        assertThat(view.cancelReason()).isEqualTo("Đổi ý");
        var event = ArgumentCaptor.forClass(OrderCancelledEvent.class);
        verify(eventPublisher).publish(event.capture());
        assertThat(event.getValue().previousStatus()).isEqualTo(OrderStatus.PAID);
        assertThat(event.getValue().occurredAt()).isEqualTo(NOW);
    }

    @Test
    void adminCancelsSomeoneElsesOrder() {
        when(orderRepository.findById(order.getId())).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);

        OrderView view = handler.handle(new CancelOrderCommand(order.getId(), new Requester(UUID.randomUUID(), true),
                null));

        assertThat(view.status()).isEqualTo(OrderStatus.CANCELLED);
    }

    @Test
    void otherCustomerGets403() {
        when(orderRepository.findById(order.getId())).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> handler.handle(
                new CancelOrderCommand(order.getId(), new Requester(UUID.randomUUID(), false), null)))
                .isInstanceOf(OrderAccessDeniedException.class);
        assertThat(order.getStatus()).isEqualTo(OrderStatus.PENDING);
        verify(orderRepository, never()).save(any());
        verifyNoInteractions(eventPublisher);
    }

    @Test
    void failedOrderGives409() {
        order.markFailed("Card declined", NOW);
        when(orderRepository.findById(order.getId())).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> handler.handle(
                new CancelOrderCommand(order.getId(), new Requester(ownerId, false), null)))
                .isInstanceOf(InvalidOrderStateException.class);
        verifyNoInteractions(eventPublisher);
    }

    @Test
    void unknownOrderGives404() {
        UUID id = UUID.randomUUID();
        when(orderRepository.findById(id)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> handler.handle(new CancelOrderCommand(id, new Requester(ownerId, false), null)))
                .isInstanceOf(OrderNotFoundException.class);
    }
}
