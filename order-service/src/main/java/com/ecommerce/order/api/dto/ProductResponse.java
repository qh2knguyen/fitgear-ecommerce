package com.ecommerce.order.api.dto;

import com.ecommerce.order.application.view.ProductView;
import com.ecommerce.order.domain.model.ProductCategory;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/** {@code sizes} is empty for one-size products: the client must not send a size for them. */
public record ProductResponse(UUID id, String name, String description, BigDecimal price, String imageUrl,
                              ProductCategory category, List<String> sizes) {

    public static ProductResponse from(ProductView v) {
        return new ProductResponse(v.id(), v.name(), v.description(), v.price(), v.imageUrl(), v.category(),
                v.sizes());
    }
}
