package com.ecommerce.order.api.dto;

import com.ecommerce.order.application.command.CreateOrderCommand;
import com.ecommerce.order.domain.model.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

/**
 * Body of POST /orders. No prices: the server reads them from the product table.
 * {@code size} is required for products that have sizes and must be left out for one-size products;
 * the order checks it against the product (400 VALIDATION_ERROR otherwise).
 */
public record CreateOrderRequest(
        @NotEmpty @Size(max = 20) List<@Valid @NotNull Item> items,
        @NotNull PaymentMethod paymentMethod) {

    public record Item(@NotNull UUID productId, @Size(max = 10) String size, @Min(1) @Max(99) int quantity) {
    }

    public CreateOrderCommand toCommand(UUID userId) {
        return new CreateOrderCommand(userId,
                items.stream().map(i -> new CreateOrderCommand.Line(i.productId(), i.size(), i.quantity())).toList(),
                paymentMethod);
    }
}
