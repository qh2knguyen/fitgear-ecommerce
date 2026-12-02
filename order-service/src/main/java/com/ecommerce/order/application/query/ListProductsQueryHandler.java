package com.ecommerce.order.application.query;

import com.ecommerce.order.application.view.ProductView;
import com.ecommerce.order.domain.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** GET /products: the seeded sample catalogue. */
@Service
public class ListProductsQueryHandler {

    private final ProductRepository productRepository;

    public ListProductsQueryHandler(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductView> handle() {
        return productRepository.findAll().stream().map(ProductView::from).toList();
    }
}
