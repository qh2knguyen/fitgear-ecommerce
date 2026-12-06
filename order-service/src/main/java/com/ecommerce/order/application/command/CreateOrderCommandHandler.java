package com.ecommerce.order.application.command;

import com.ecommerce.order.application.port.OrderEventPublisher;
import com.ecommerce.order.application.port.UserVerifier;
import com.ecommerce.order.application.view.OrderView;
import com.ecommerce.order.domain.event.OrderCreatedEvent;
import com.ecommerce.order.domain.exception.ProductNotFoundException;
import com.ecommerce.order.domain.model.Order;
import com.ecommerce.order.domain.model.OrderItem;
import com.ecommerce.order.domain.model.Product;
import com.ecommerce.order.domain.repository.OrderRepository;
import com.ecommerce.order.domain.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * POST /orders: verify the user with Identity, price the lines from the product table and check their
 * sizes, save the order as PENDING, publish OrderCreatedEvent.
 * <p>
 * Not {@code @Transactional} on purpose: the Identity call must not hold a database connection, and
 * saving the order is a single write that the repository does atomically.
 */
@Service
public class CreateOrderCommandHandler {

    private final UserVerifier userVerifier;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final OrderEventPublisher eventPublisher;
    private final Clock clock;

    public CreateOrderCommandHandler(UserVerifier userVerifier, ProductRepository productRepository,
                                     OrderRepository orderRepository, OrderEventPublisher eventPublisher,
                                     Clock clock) {
        this.userVerifier = userVerifier;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.eventPublisher = eventPublisher;
        this.clock = clock;
    }

    public OrderView handle(CreateOrderCommand command) {
        userVerifier.verify(command.userId());

        List<UUID> productIds = command.items().stream().map(CreateOrderCommand.Line::productId).distinct().toList();
        Map<UUID, Product> products = productRepository.findAllByIds(productIds).stream()
                .collect(Collectors.toMap(Product::id, Function.identity()));

        List<OrderItem> items = command.items().stream().map(line -> {
            Product product = products.get(line.productId());
            if (product == null) {
                throw new ProductNotFoundException(line.productId());
            }
            return OrderItem.of(product, line.size(), line.quantity());
        }).toList();

        Instant now = clock.instant();
        Order saved = orderRepository.save(Order.place(command.userId(), items, command.paymentMethod(), now));
        eventPublisher.publish(OrderCreatedEvent.of(saved, now));
        return OrderView.from(saved);
    }
}
