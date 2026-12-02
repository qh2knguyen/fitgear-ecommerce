package com.ecommerce.payment.domain.model;

/** Same values as Order's PaymentMethod; each service keeps its own copy (no shared domain classes). */
public enum PaymentMethod {
    CREDIT_CARD,
    E_WALLET,
    BANK_TRANSFER
}
