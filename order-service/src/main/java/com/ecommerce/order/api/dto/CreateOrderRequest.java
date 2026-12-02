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

/** Body of POST /orders. No prices: the server reads them from the product table. */
public record CreateOrderRequest(
        @NotEmpty @Size(max = 20) List<@Valid @NotNull Item> items,
        @NotNull PaymentMethod paymentMethod) {

    public record Item(@NotNull UUID productId, @Min(1) @Max(99) int quantity) {
    }

    public CreateOrderCommand toCommand(UUID userId) {
        return new CreateOrderCommand(userId,
                items.stream().map(i -> new CreateOrderCommand.Line(i.productId(), i.quantity())).toList(),
                paymentMethod);
    }
}
