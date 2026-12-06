package com.ecommerce.order.application.command;

import com.ecommerce.order.application.exception.IdentityUnavailableException;
import com.ecommerce.order.application.port.OrderEventPublisher;
import com.ecommerce.order.application.port.UserVerifier;
import com.ecommerce.order.application.view.OrderView;
import com.ecommerce.order.domain.event.OrderCreatedEvent;
import com.ecommerce.order.domain.exception.ProductNotFoundException;
import com.ecommerce.order.domain.exception.InvalidOrderException;
import com.ecommerce.order.domain.model.ProductCategory;
import com.ecommerce.order.domain.model.Order;
import com.ecommerce.order.domain.model.OrderStatus;
import com.ecommerce.order.domain.model.PaymentMethod;
import com.ecommerce.order.domain.model.Product;
import com.ecommerce.order.domain.repository.OrderRepository;
import com.ecommerce.order.domain.repository.ProductRepository;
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
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CreateOrderCommandHandlerTest {

    private static final Instant NOW = Instant.parse("2026-12-04T09:00:00Z");

    @Mock
    private UserVerifier userVerifier;
    @Mock
    private ProductRepository productRepository;
    @Mock
    private OrderRepository orderRepository;
    @Mock
    private OrderEventPublisher eventPublisher;

    private CreateOrderCommandHandler handler;

    private final UUID userId = UUID.randomUUID();
    private final Product shoes = new Product(UUID.randomUUID(), "Giày chạy bộ", null, new BigDecimal("1290000"),
            null, ProductCategory.FOOTWEAR, List.of("40", "41", "42"));

    @BeforeEach
    void setUp() {
        handler = new CreateOrderCommandHandler(userVerifier, productRepository, orderRepository, eventPublisher,
                Clock.fixed(NOW, ZoneOffset.UTC));
    }

    @Test
    void savesPendingOrderPricedFromCatalogueAndPublishesEvent() {
        when(productRepository.findAllByIds(List.of(shoes.id()))).thenReturn(List.of(shoes));
        when(orderRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var command = new CreateOrderCommand(userId, List.of(new CreateOrderCommand.Line(shoes.id(), "42", 2)),
                PaymentMethod.CREDIT_CARD);
        OrderView view = handler.handle(command);

        assertThat(view.status()).isEqualTo(OrderStatus.PENDING);
        assertThat(view.userId()).isEqualTo(userId);
        assertThat(view.totalAmount()).isEqualByComparingTo("2580000");
        assertThat(view.items()).singleElement().satisfies(item -> {
            assertThat(item.productName()).isEqualTo("Giày chạy bộ");
            assertThat(item.size()).isEqualTo("42");
            assertThat(item.unitPrice()).isEqualByComparingTo("1290000");
        });

        verify(userVerifier).verify(userId);
        var event = ArgumentCaptor.forClass(OrderCreatedEvent.class);
        verify(eventPublisher).publish(event.capture());
        assertThat(event.getValue().orderId()).isEqualTo(view.id());
        assertThat(event.getValue().amount()).isEqualByComparingTo("2580000");
        assertThat(event.getValue().paymentMethod()).isEqualTo(PaymentMethod.CREDIT_CARD);
    }

    @Test
    void unknownProductGives404AndSavesNothing() {
        UUID unknown = UUID.randomUUID();
        when(productRepository.findAllByIds(anyCollection())).thenReturn(List.of());

        var command = new CreateOrderCommand(userId, List.of(new CreateOrderCommand.Line(unknown, null, 1)),
                PaymentMethod.E_WALLET);

        assertThatThrownBy(() -> handler.handle(command))
                .isInstanceOf(ProductNotFoundException.class)
                .hasMessageContaining(unknown.toString());
        verify(orderRepository, never()).save(any(Order.class));
        verifyNoInteractions(eventPublisher);
    }

    @Test
    void missingSizeIsRejectedAndSavesNothing() {
        when(productRepository.findAllByIds(List.of(shoes.id()))).thenReturn(List.of(shoes));

        var command = new CreateOrderCommand(userId, List.of(new CreateOrderCommand.Line(shoes.id(), null, 1)),
                PaymentMethod.E_WALLET);

        assertThatThrownBy(() -> handler.handle(command))
                .isInstanceOf(InvalidOrderException.class)
                .hasMessageContaining("needs a size");
        verify(orderRepository, never()).save(any(Order.class));
        verifyNoInteractions(eventPublisher);
    }

    @Test
    void identityDownStopsBeforeTouchingTheDatabase() {
        doThrow(new IdentityUnavailableException(new RuntimeException("timeout"))).when(userVerifier).verify(userId);

        var command = new CreateOrderCommand(userId, List.of(new CreateOrderCommand.Line(shoes.id(), "41", 1)),
                PaymentMethod.E_WALLET);

        assertThatThrownBy(() -> handler.handle(command)).isInstanceOf(IdentityUnavailableException.class);
        verifyNoInteractions(productRepository, orderRepository, eventPublisher);
    }
}
