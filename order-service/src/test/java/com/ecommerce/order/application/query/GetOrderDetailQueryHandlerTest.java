package com.ecommerce.order.application.query;

import com.ecommerce.order.application.Requester;
import com.ecommerce.order.application.port.PaymentLookup;
import com.ecommerce.order.application.port.PaymentQueryPort;
import com.ecommerce.order.application.view.OrderDetailView;
import com.ecommerce.order.domain.exception.OrderAccessDeniedException;
import com.ecommerce.order.domain.model.Order;
import com.ecommerce.order.domain.model.OrderItem;
import com.ecommerce.order.domain.model.PaymentMethod;
import com.ecommerce.order.domain.repository.OrderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GetOrderDetailQueryHandlerTest {

    @Mock
    private OrderRepository orderRepository;
    @Mock
    private PaymentQueryPort paymentQuery;

    private GetOrderDetailQueryHandler handler;
    private final UUID ownerId = UUID.randomUUID();
    private Order order;

    @BeforeEach
    void setUp() {
        handler = new GetOrderDetailQueryHandler(orderRepository, paymentQuery);
        order = Order.place(ownerId, List.of(new OrderItem(UUID.randomUUID(), "Bình nước thể thao", null, BigDecimal.TEN, 1)),
                PaymentMethod.CREDIT_CARD, Instant.parse("2026-12-04T09:00:00Z"));
    }

    @Test
    void ownerGetsOrderWithPaymentLookup() {
        var unavailable = new PaymentLookup.Unavailable("Payment service is temporarily unavailable");
        when(orderRepository.findById(order.getId())).thenReturn(Optional.of(order));
        when(paymentQuery.findByOrderId(order.getId())).thenReturn(unavailable);

        OrderDetailView detail = handler.handle(new GetOrderDetailQuery(order.getId(), new Requester(ownerId, false)));

        assertThat(detail.order().id()).isEqualTo(order.getId());
        assertThat(detail.payment()).isEqualTo(unavailable);
    }

    @Test
    void otherCustomerIsRejectedBeforeCallingPayment() {
        when(orderRepository.findById(order.getId())).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> handler.handle(
                new GetOrderDetailQuery(order.getId(), new Requester(UUID.randomUUID(), false))))
                .isInstanceOf(OrderAccessDeniedException.class);
        verifyNoInteractions(paymentQuery);
    }
}
