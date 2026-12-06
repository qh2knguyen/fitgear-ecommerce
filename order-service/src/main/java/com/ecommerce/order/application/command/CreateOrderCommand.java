package com.ecommerce.order.application.command;

import com.ecommerce.order.domain.model.PaymentMethod;

import java.util.List;
import java.util.UUID;

/**
 * Place an order for {@code userId}. Only product ids, sizes and quantities come from the client: prices
 * are read from the product table.
 */
public record CreateOrderCommand(UUID userId, List<Line> items, PaymentMethod paymentMethod) {

    public CreateOrderCommand {
        items = items == null ? List.of() : List.copyOf(items);
    }

    /** {@code size} is null for one-size products. */
    public record Line(UUID productId, String size, int quantity) {
    }
}
