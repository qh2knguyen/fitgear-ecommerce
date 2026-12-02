package com.ecommerce.order.api.controller;

import com.ecommerce.order.api.dto.OrderSummaryResponse;
import com.ecommerce.order.api.dto.PageResponse;
import com.ecommerce.order.application.query.GetOrderHistoryQuery;
import com.ecommerce.order.application.query.GetOrderHistoryQueryHandler;
import com.ecommerce.order.domain.model.OrderStatus;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/admin/orders")
@Tag(name = "Admin")
public class AdminOrderController {

    private final GetOrderHistoryQueryHandler getOrderHistory;

    public AdminOrderController(GetOrderHistoryQueryHandler getOrderHistory) {
        this.getOrderHistory = getOrderHistory;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Every order, newest first, optional status / userId filter (ADMIN)")
    public PageResponse<OrderSummaryResponse> all(@RequestParam(required = false) OrderStatus status,
                                                  @RequestParam(required = false) UUID userId,
                                                  @RequestParam(defaultValue = "0") @Min(0) int page,
                                                  @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
        var query = new GetOrderHistoryQuery(userId, status, page, size);
        return PageResponse.from(getOrderHistory.handle(query), OrderSummaryResponse::from);
    }
}
