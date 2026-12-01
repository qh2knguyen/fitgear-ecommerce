/**
 * Shared security for all services: JwtService (issue/verify, secret from env JWT_SECRET),
 * JwtAuthFilter and the common stateless SecurityFilterChain with method security (@PreAuthorize),
 * wired by CommonSecurityAutoConfiguration.
 */
package com.ecommerce.common.security;
