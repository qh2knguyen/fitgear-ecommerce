package com.ecommerce.common.security;

/** Role names as they appear in the JWT and in Spring Security authorities. */
public final class Roles {

    public static final String ADMIN = "ROLE_ADMIN";
    public static final String CUSTOMER = "ROLE_CUSTOMER";

    private Roles() {
    }
}
