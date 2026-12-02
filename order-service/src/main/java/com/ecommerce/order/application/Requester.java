package com.ecommerce.order.application;

import java.util.UUID;

/**
 * Who is asking, as far as use cases care: the user id from the JWT and whether they are an admin.
 * Keeps the application layer independent of the security library's types.
 */
public record Requester(UUID userId, boolean admin) {
}
