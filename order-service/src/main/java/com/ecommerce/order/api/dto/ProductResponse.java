package com.ecommerce.order.api.dto;

import com.ecommerce.order.application.view.ProductView;

import java.math.BigDecimal;
import java.util.UUID;

public record ProductResponse(UUID id, String name, String description, BigDecimal price, String imageUrl) {

    public static ProductResponse from(ProductView v) {
        return new ProductResponse(v.id(), v.name(), v.description(), v.price(), v.imageUrl());
    }
}
