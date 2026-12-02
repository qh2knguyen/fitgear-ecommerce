package com.ecommerce.order.application.view;

import com.ecommerce.order.application.port.PaymentLookup;

/** Order plus what Payment said about it (GET /orders/{id}). */
public record OrderDetailView(OrderView order, PaymentLookup payment) {
}
