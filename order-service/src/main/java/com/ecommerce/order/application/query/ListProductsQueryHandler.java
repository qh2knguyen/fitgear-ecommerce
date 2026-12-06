package com.ecommerce.order.application.query;

import com.ecommerce.order.application.view.ProductView;
import com.ecommerce.order.domain.model.ProductCategory;
import com.ecommerce.order.domain.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** GET /products: the seeded sample catalogue, optionally one category only. */
@Service
public class ListProductsQueryHandler {

    private final ProductRepository productRepository;

    public ListProductsQueryHandler(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    /** @param category null for every category */
    @Transactional(readOnly = true)
    public List<ProductView> handle(ProductCategory category) {
        var products = category == null ? productRepository.findAll() : productRepository.findByCategory(category);
        return products.stream().map(ProductView::from).toList();
    }
}
