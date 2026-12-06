package com.ecommerce.order.infrastructure.persistence;

import com.ecommerce.order.domain.model.ProductCategory;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

interface SpringDataProductRepository extends JpaRepository<ProductJpaEntity, UUID> {

    List<ProductJpaEntity> findByCategory(ProductCategory category, Sort sort);
}
