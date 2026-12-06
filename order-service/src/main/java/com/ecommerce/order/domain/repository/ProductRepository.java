package com.ecommerce.order.domain.repository;

import com.ecommerce.order.domain.model.Product;
import com.ecommerce.order.domain.model.ProductCategory;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

/** Port to the sample product catalogue. */
public interface ProductRepository {

    /** All products, by name. */
    List<Product> findAll();

    /** Products of one category, by name. */
    List<Product> findByCategory(ProductCategory category);

    /** The products among {@code ids} that exist (unknown ids are simply missing from the result). */
    List<Product> findAllByIds(Collection<UUID> ids);
}
