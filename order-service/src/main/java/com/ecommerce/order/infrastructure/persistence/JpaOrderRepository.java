package com.ecommerce.order.infrastructure.persistence;

import com.ecommerce.order.domain.model.Order;
import com.ecommerce.order.domain.model.OrderItem;
import com.ecommerce.order.domain.repository.OrderRepository;
import com.ecommerce.order.domain.repository.OrderSearchCriteria;
import com.ecommerce.order.domain.repository.PageResult;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Adapter: domain {@link OrderRepository} backed by Spring Data JPA.
 * Transactional itself, so lazy order items can be mapped to the domain here even when the caller has no
 * transaction; when the caller has one, it joins it.
 */
@Repository
@Transactional
public class JpaOrderRepository implements OrderRepository {

    private final SpringDataOrderRepository jpa;

    public JpaOrderRepository(SpringDataOrderRepository jpa) {
        this.jpa = jpa;
    }

    /**
     * New order: inserted with its lines. Existing order: only status fields are copied onto the managed
     * entity (lines never change), and @Version guards against concurrent updates.
     */
    @Override
    public Order save(Order order) {
        OrderJpaEntity entity = jpa.findById(order.getId()).orElseGet(() -> newEntity(order));
        entity.updateState(order.getStatus(), order.getFailureReason(), order.getCancelReason(),
                order.getUpdatedAt());
        return toDomain(jpa.save(entity));
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Order> findById(UUID id) {
        return jpa.findById(id).map(JpaOrderRepository::toDomain);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResult<Order> search(OrderSearchCriteria criteria, int page, int size) {
        var pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<OrderJpaEntity> result = jpa.findAll(matching(criteria), pageable);
        return new PageResult<>(result.map(JpaOrderRepository::toDomain).getContent(), page, size,
                result.getTotalElements());
    }

    private static Specification<OrderJpaEntity> matching(OrderSearchCriteria criteria) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (criteria.userId() != null) {
                predicates.add(cb.equal(root.get("userId"), criteria.userId()));
            }
            if (criteria.status() != null) {
                predicates.add(cb.equal(root.get("status"), criteria.status()));
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };
    }

    private static OrderJpaEntity newEntity(Order order) {
        List<OrderItemEmbeddable> items = order.getItems().stream()
                .map(i -> new OrderItemEmbeddable(i.productId(), i.productName(), i.size(), i.unitPrice(),
                        i.quantity()))
                .toList();
        return new OrderJpaEntity(order.getId(), order.getUserId(), order.getPaymentMethod(),
                order.getTotalAmount(), items, order.getCreatedAt());
    }

    private static Order toDomain(OrderJpaEntity e) {
        List<OrderItem> items = e.getItems().stream()
                .map(i -> new OrderItem(i.getProductId(), i.getProductName(), i.getSize(), i.getUnitPrice(),
                        i.getQuantity()))
                .toList();
        return Order.restore(e.getId(), e.getUserId(), e.getStatus(), e.getPaymentMethod(), items,
                e.getFailureReason(), e.getCancelReason(), e.getCreatedAt(), e.getUpdatedAt());
    }
}
