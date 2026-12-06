package com.ecommerce.order.api.controller;

import com.ecommerce.order.api.dto.ProductResponse;
import com.ecommerce.order.application.query.ListProductsQueryHandler;
import com.ecommerce.order.domain.model.ProductCategory;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/products")
@Tag(name = "Products")
public class ProductController {

    private final ListProductsQueryHandler listProducts;

    public ProductController(ListProductsQueryHandler listProducts) {
        this.listProducts = listProducts;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @Operation(summary = "Product catalogue, optional category filter (CUSTOMER, ADMIN)")
    public List<ProductResponse> list(@RequestParam(required = false) ProductCategory category) {
        return listProducts.handle(category).stream().map(ProductResponse::from).toList();
    }
}
