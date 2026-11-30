/**
 * Shared security for all services (M1): JwtService (issue/verify, secret from env JWT_SECRET),
 * JwtAuthFilter, common SecurityConfig with method security (@PreAuthorize),
 * and the unified error response { code, message, timestamp }.
 */
package com.ecommerce.common.security;
