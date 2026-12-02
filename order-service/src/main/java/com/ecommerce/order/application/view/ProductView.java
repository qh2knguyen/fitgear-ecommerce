package com.ecommerce.order.application.view;

import com.ecommerce.order.domain.model.Product;

import java.math.BigDecimal;
import java.util.UUID;

public record ProductView(UUID id, String name, String description, BigDecimal price, String imageUrl) {

    public static ProductView from(Product product) {
        return new ProductView(product.id(), product.name(), product.description(), product.price(),
                product.imageUrl());
    }
}
