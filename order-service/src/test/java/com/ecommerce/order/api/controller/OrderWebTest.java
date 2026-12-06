package com.ecommerce.order.api.controller;

import com.ecommerce.common.security.CommonSecurityAutoConfiguration;
import com.ecommerce.common.security.JwtService;
import com.ecommerce.common.security.Roles;
import com.ecommerce.order.application.exception.IdentityUnavailableException;
import com.ecommerce.order.application.port.PaymentInfo;
import com.ecommerce.order.application.port.PaymentLookup;
import com.ecommerce.order.application.query.GetOrderHistoryQuery;
import com.ecommerce.order.application.query.GetOrderDetailQueryHandler;
import com.ecommerce.order.application.query.GetOrderHistoryQueryHandler;
import com.ecommerce.order.application.query.ListProductsQueryHandler;
import com.ecommerce.order.application.command.CancelOrderCommandHandler;
import com.ecommerce.order.application.command.CreateOrderCommandHandler;
import com.ecommerce.order.application.view.OrderDetailView;
import com.ecommerce.order.application.view.OrderItemView;
import com.ecommerce.order.application.view.OrderView;
import com.ecommerce.order.application.view.PageView;
import com.ecommerce.order.application.view.ProductView;
import com.ecommerce.order.domain.exception.InvalidOrderStateException;
import com.ecommerce.order.domain.exception.OrderAccessDeniedException;
import com.ecommerce.order.domain.model.OrderStatus;
import com.ecommerce.order.domain.model.PaymentMethod;
import com.ecommerce.order.domain.model.ProductCategory;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.ImportAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Web layer + the real shared security (JWT filter, 401/403, exception handlers); handlers mocked.
 */
@WebMvcTest(controllers = {OrderController.class, AdminOrderController.class, ProductController.class})
@ImportAutoConfiguration(CommonSecurityAutoConfiguration.class)
@TestPropertySource(properties = {
        // 48 zero bytes, Base64: test-only secret
        "app.security.jwt.secret=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"
})
class OrderWebTest {

    private static final String CREATE_BODY = """
            { "items": [ { "productId": "00000000-0000-4000-8000-000000000001", "quantity": 2 },
                         { "productId": "00000000-0000-4000-8000-000000000005", "size": "42", "quantity": 1 } ],
              "paymentMethod": "CREDIT_CARD" }
            """;

    @Autowired
    private MockMvc mvc;
    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private CreateOrderCommandHandler createOrder;
    @MockitoBean
    private CancelOrderCommandHandler cancelOrder;
    @MockitoBean
    private GetOrderDetailQueryHandler getOrderDetail;
    @MockitoBean
    private GetOrderHistoryQueryHandler getOrderHistory;
    @MockitoBean
    private ListProductsQueryHandler listProducts;

    private final UUID userId = UUID.randomUUID();
    private final UUID orderId = UUID.randomUUID();

    private String bearer(String role) {
        return "Bearer " + jwtService.generateToken(userId, "alice@example.com", List.of(role));
    }

    private OrderView order(OrderStatus status) {
        var item = new OrderItemView(UUID.randomUUID(), "Giày chạy bộ đệm êm", "42", new BigDecimal("1290000"), 2,
                new BigDecimal("2580000"));
        Instant now = Instant.parse("2026-12-04T09:00:00Z");
        return new OrderView(orderId, userId, status, PaymentMethod.CREDIT_CARD, new BigDecimal("2580000"),
                List.of(item), null, null, now, now);
    }

    @Test
    void noTokenGives401() throws Exception {
        mvc.perform(get("/products"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void customerSeesProducts() throws Exception {
        when(listProducts.handle(null)).thenReturn(List.of(new ProductView(UUID.randomUUID(),
                "Giày chạy bộ đệm êm", "Đế EVA", new BigDecimal("1490000"), "/img/products/running-shoes.png",
                ProductCategory.FOOTWEAR, List.of("41", "42"))));

        mvc.perform(get("/products").header("Authorization", bearer(Roles.CUSTOMER)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Giày chạy bộ đệm êm"))
                .andExpect(jsonPath("$[0].price").value(1490000))
                .andExpect(jsonPath("$[0].category").value("FOOTWEAR"))
                .andExpect(jsonPath("$[0].sizes[1]").value("42"));
    }

    @Test
    void productsCanBeFilteredByCategory() throws Exception {
        when(listProducts.handle(ProductCategory.EQUIPMENT)).thenReturn(List.of());

        mvc.perform(get("/products").param("category", "EQUIPMENT").header("Authorization", bearer(Roles.CUSTOMER)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
        verify(listProducts).handle(ProductCategory.EQUIPMENT);
    }

    @Test
    void unknownCategoryGives400() throws Exception {
        mvc.perform(get("/products").param("category", "FOOD").header("Authorization", bearer(Roles.CUSTOMER)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
        verifyNoInteractions(listProducts);
    }

    @Test
    void customerCreatesOrder201WithLocation() throws Exception {
        when(createOrder.handle(any())).thenReturn(order(OrderStatus.PENDING));

        mvc.perform(post("/orders").header("Authorization", bearer(Roles.CUSTOMER))
                        .contentType(MediaType.APPLICATION_JSON).content(CREATE_BODY))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/orders/" + orderId))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.totalAmount").value(2580000))
                .andExpect(jsonPath("$.items[0].subtotal").value(2580000))
                .andExpect(jsonPath("$.items[0].size").value("42"))
                .andExpect(jsonPath("$.payment").doesNotExist());
        verify(createOrder).handle(argThat(c -> c.items().get(0).size() == null
                && "42".equals(c.items().get(1).size())));
    }

    @Test
    void adminCannotCreateOrder403() throws Exception {
        mvc.perform(post("/orders").header("Authorization", bearer(Roles.ADMIN))
                        .contentType(MediaType.APPLICATION_JSON).content(CREATE_BODY))
                .andExpect(status().isForbidden());
        verifyNoInteractions(createOrder);
    }

    @Test
    void invalidOrderBodyGives400() throws Exception {
        mvc.perform(post("/orders").header("Authorization", bearer(Roles.CUSTOMER))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{ \"items\": [ { \"productId\": null, \"quantity\": 0 } ] }"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.errors.length()").value(3));
    }

    @Test
    void identityDownGives503() throws Exception {
        when(createOrder.handle(any())).thenThrow(new IdentityUnavailableException(new RuntimeException("timeout")));

        mvc.perform(post("/orders").header("Authorization", bearer(Roles.CUSTOMER))
                        .contentType(MediaType.APPLICATION_JSON).content(CREATE_BODY))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.code").value("IDENTITY_UNAVAILABLE"));
    }

    @Test
    void myOrdersAreFilteredByTokenUser() throws Exception {
        var query = GetOrderHistoryQuery.ofUser(userId, OrderStatus.PAID, 0, 10);
        when(getOrderHistory.handle(query)).thenReturn(new PageView<>(List.of(), 0, 10, 0, 0));

        mvc.perform(get("/orders?status=PAID").header("Authorization", bearer(Roles.CUSTOMER)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));
        verify(getOrderHistory).handle(query);
    }

    @Test
    void unknownStatusFilterGives400() throws Exception {
        mvc.perform(get("/orders?status=SHIPPED").header("Authorization", bearer(Roles.CUSTOMER)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    void detailIncludesPayment() throws Exception {
        var payment = new PaymentInfo(UUID.randomUUID(), "SUCCESS", new BigDecimal("2580000"), "CREDIT_CARD", null,
                Instant.parse("2026-12-04T09:00:02Z"));
        when(getOrderDetail.handle(any())).thenReturn(
                new OrderDetailView(order(OrderStatus.PAID), new PaymentLookup.Found(payment)));

        mvc.perform(get("/orders/" + orderId).header("Authorization", bearer(Roles.CUSTOMER)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.payment.available").value(true))
                .andExpect(jsonPath("$.payment.status").value("SUCCESS"))
                .andExpect(jsonPath("$.payment.message").doesNotExist());
    }

    @Test
    void detailStillLoadsWhenPaymentIsDown() throws Exception {
        when(getOrderDetail.handle(any())).thenReturn(new OrderDetailView(order(OrderStatus.PENDING),
                new PaymentLookup.Unavailable("Payment service is temporarily unavailable")));

        mvc.perform(get("/orders/" + orderId).header("Authorization", bearer(Roles.CUSTOMER)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.payment.available").value(false))
                .andExpect(jsonPath("$.payment.message").value("Payment service is temporarily unavailable"));
    }

    @Test
    void someoneElsesOrderGives403() throws Exception {
        when(getOrderDetail.handle(any())).thenThrow(new OrderAccessDeniedException(orderId));

        mvc.perform(get("/orders/" + orderId).header("Authorization", bearer(Roles.CUSTOMER)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    void cancellingFailedOrderGives409() throws Exception {
        when(cancelOrder.handle(any()))
                .thenThrow(new InvalidOrderStateException(orderId, OrderStatus.FAILED, OrderStatus.CANCELLED));

        mvc.perform(post("/orders/" + orderId + "/cancel").header("Authorization", bearer(Roles.CUSTOMER)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("INVALID_ORDER_STATE"));
    }

    @Test
    void cancelWithoutBodyWorks() throws Exception {
        when(cancelOrder.handle(any())).thenReturn(order(OrderStatus.CANCELLED));

        mvc.perform(post("/orders/" + orderId + "/cancel").header("Authorization", bearer(Roles.ADMIN)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
    }

    @Test
    void customerCannotListAllOrders403() throws Exception {
        mvc.perform(get("/admin/orders").header("Authorization", bearer(Roles.CUSTOMER)))
                .andExpect(status().isForbidden());
        verifyNoInteractions(getOrderHistory);
    }

    @Test
    void adminListsAllOrders() throws Exception {
        when(getOrderHistory.handle(new GetOrderHistoryQuery(null, null, 0, 10)))
                .thenReturn(new PageView<>(List.of(), 0, 10, 0, 0));

        mvc.perform(get("/admin/orders").header("Authorization", bearer(Roles.ADMIN)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page").value(0));
    }
}
