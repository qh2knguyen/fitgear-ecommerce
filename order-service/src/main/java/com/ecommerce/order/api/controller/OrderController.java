package com.ecommerce.order.api.controller;

import com.ecommerce.common.security.AuthenticatedUser;
import com.ecommerce.order.api.dto.CancelOrderRequest;
import com.ecommerce.order.api.dto.CreateOrderRequest;
import com.ecommerce.order.api.dto.OrderResponse;
import com.ecommerce.order.api.dto.OrderSummaryResponse;
import com.ecommerce.order.api.dto.PageResponse;
import com.ecommerce.order.application.Requester;
import com.ecommerce.order.application.command.CancelOrderCommand;
import com.ecommerce.order.application.command.CancelOrderCommandHandler;
import com.ecommerce.order.application.command.CreateOrderCommandHandler;
import com.ecommerce.order.application.query.GetOrderDetailQuery;
import com.ecommerce.order.application.query.GetOrderDetailQueryHandler;
import com.ecommerce.order.application.query.GetOrderHistoryQuery;
import com.ecommerce.order.application.query.GetOrderHistoryQueryHandler;
import com.ecommerce.order.application.view.OrderView;
import com.ecommerce.order.domain.model.OrderStatus;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.UUID;

/**
 * Orders of the logged-in user. Commands (create, cancel) and queries (detail, history) go to separate
 * handlers (CQRS); the controller never touches a repository.
 */
@RestController
@RequestMapping("/orders")
@Tag(name = "Orders")
public class OrderController {

    private final CreateOrderCommandHandler createOrder;
    private final CancelOrderCommandHandler cancelOrder;
    private final GetOrderDetailQueryHandler getOrderDetail;
    private final GetOrderHistoryQueryHandler getOrderHistory;

    public OrderController(CreateOrderCommandHandler createOrder, CancelOrderCommandHandler cancelOrder,
                           GetOrderDetailQueryHandler getOrderDetail, GetOrderHistoryQueryHandler getOrderHistory) {
        this.createOrder = createOrder;
        this.cancelOrder = cancelOrder;
        this.getOrderDetail = getOrderDetail;
        this.getOrderHistory = getOrderHistory;
    }

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Place an order: PENDING until Payment answers (CUSTOMER)")
    public ResponseEntity<OrderResponse> create(@Valid @RequestBody CreateOrderRequest request,
                                                @AuthenticationPrincipal AuthenticatedUser caller) {
        OrderView order = createOrder.handle(request.toCommand(caller.userId()));
        return ResponseEntity.created(URI.create("/orders/" + order.id())).body(OrderResponse.from(order));
    }

    @GetMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "My orders, newest first, optional status filter (CUSTOMER)")
    public PageResponse<OrderSummaryResponse> myOrders(@RequestParam(required = false) OrderStatus status,
                                                       @RequestParam(defaultValue = "0") @Min(0) int page,
                                                       @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size,
                                                       @AuthenticationPrincipal AuthenticatedUser caller) {
        var query = GetOrderHistoryQuery.ofUser(caller.userId(), status, page, size);
        return PageResponse.from(getOrderHistory.handle(query), OrderSummaryResponse::from);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @Operation(summary = "Order detail with its payment from Payment service (owner, ADMIN)")
    public OrderResponse detail(@PathVariable UUID id, @AuthenticationPrincipal AuthenticatedUser caller) {
        return OrderResponse.from(getOrderDetail.handle(new GetOrderDetailQuery(id, requester(caller))));
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @Operation(summary = "Cancel a PENDING or PAID order (owner, ADMIN)")
    public OrderResponse cancel(@PathVariable UUID id,
                                @Valid @RequestBody(required = false) CancelOrderRequest request,
                                @AuthenticationPrincipal AuthenticatedUser caller) {
        String reason = request == null ? null : request.reason();
        return OrderResponse.from(cancelOrder.handle(new CancelOrderCommand(id, requester(caller), reason)));
    }

    static Requester requester(AuthenticatedUser caller) {
        return new Requester(caller.userId(), caller.isAdmin());
    }
}
