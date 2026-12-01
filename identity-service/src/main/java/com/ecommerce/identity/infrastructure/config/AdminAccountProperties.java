package com.ecommerce.identity.infrastructure.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** {@code identity.admin.*}: the administrator account created at startup (env ADMIN_EMAIL, ADMIN_PASSWORD). */
@ConfigurationProperties(prefix = "identity.admin")
public record AdminAccountProperties(String email, String password, String fullName) {
}
