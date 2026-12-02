package com.ecommerce.order.domain.repository;

import com.ecommerce.order.domain.model.Order;

import java.util.Optional;
import java.util.UUID;

/** Port to order storage. Implemented with JPA in infrastructure.persistence. */
public interface OrderRepository {

    Order save(Order order);

    Optional<Order> findById(UUID id);

    /** Orders matching {@code criteria}, newest first. */
    PageResult<Order> search(OrderSearchCriteria criteria, int page, int size);
}
