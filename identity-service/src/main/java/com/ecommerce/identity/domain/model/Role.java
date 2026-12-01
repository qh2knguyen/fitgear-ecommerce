package com.ecommerce.identity.domain.model;

/** Roles of a user; the names are used as-is in the JWT {@code roles} claim. */
public enum Role {
    ROLE_CUSTOMER,
    ROLE_ADMIN
}
