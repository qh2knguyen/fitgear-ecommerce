/**
 * Resilience4j observability: logs each circuit breaker state change (M4). The breakers themselves are on
 * the Feign adapters of infrastructure.external, configured in application.yml.
 */
package com.ecommerce.order.infrastructure.resilience;
