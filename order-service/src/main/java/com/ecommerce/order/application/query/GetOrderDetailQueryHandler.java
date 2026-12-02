package com.ecommerce.order.application.query;

import com.ecommerce.order.application.port.PaymentLookup;
import com.ecommerce.order.application.port.PaymentQueryPort;
import com.ecommerce.order.application.view.OrderDetailView;
import com.ecommerce.order.application.view.OrderView;
import com.ecommerce.order.domain.exception.OrderAccessDeniedException;
import com.ecommerce.order.domain.exception.OrderNotFoundException;
import com.ecommerce.order.domain.model.Order;
import com.ecommerce.order.domain.repository.OrderRepository;
import org.springframework.stereotype.Service;

/**
 * GET /orders/{id}: the order from our database plus its payment from Payment service (Feign, circuit
 * breaker paymentService). This is the endpoint JMeter loads in M4.
 * <p>
 * Not {@code @Transactional}: the slow remote call must not hold a database connection.
 */
@Service
public class GetOrderDetailQueryHandler {

    private final OrderRepository orderRepository;
    private final PaymentQueryPort paymentQuery;

    public GetOrderDetailQueryHandler(OrderRepository orderRepository, PaymentQueryPort paymentQuery) {
        this.orderRepository = orderRepository;
        this.paymentQuery = paymentQuery;
    }

    public OrderDetailView handle(GetOrderDetailQuery query) {
        Order order = orderRepository.findById(query.orderId())
                .orElseThrow(() -> new OrderNotFoundException(query.orderId()));
        if (!order.isAccessibleBy(query.requester().userId(), query.requester().admin())) {
            throw new OrderAccessDeniedException(order.getId());
        }
        PaymentLookup payment = paymentQuery.findByOrderId(order.getId());
        return new OrderDetailView(OrderView.from(order), payment);
    }
}
