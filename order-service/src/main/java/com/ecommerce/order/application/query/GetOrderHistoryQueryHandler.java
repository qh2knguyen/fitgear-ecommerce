package com.ecommerce.order.application.query;

import com.ecommerce.order.application.view.OrderSummaryView;
import com.ecommerce.order.application.view.PageView;
import com.ecommerce.order.domain.repository.OrderRepository;
import com.ecommerce.order.domain.repository.OrderSearchCriteria;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** GET /orders (own orders) and GET /admin/orders (all orders). */
@Service
public class GetOrderHistoryQueryHandler {

    private final OrderRepository orderRepository;

    public GetOrderHistoryQueryHandler(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @Transactional(readOnly = true)
    public PageView<OrderSummaryView> handle(GetOrderHistoryQuery query) {
        var criteria = new OrderSearchCriteria(query.userId(), query.status());
        return PageView.from(orderRepository.search(criteria, query.page(), query.size()).map(OrderSummaryView::from));
    }
}
