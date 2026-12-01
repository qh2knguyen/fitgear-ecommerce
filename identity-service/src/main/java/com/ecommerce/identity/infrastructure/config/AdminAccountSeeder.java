package com.ecommerce.identity.infrastructure.config;

import com.ecommerce.identity.application.usecase.SeedAdminUseCase;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Seeds the ADMIN account at startup. Done in code instead of a Flyway script so the password comes from
 * the environment and is hashed with the same BCrypt encoder as everything else.
 */
@Component
@EnableConfigurationProperties(AdminAccountProperties.class)
public class AdminAccountSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminAccountSeeder.class);

    private final SeedAdminUseCase seedAdmin;
    private final AdminAccountProperties admin;

    public AdminAccountSeeder(SeedAdminUseCase seedAdmin, AdminAccountProperties admin) {
        this.seedAdmin = seedAdmin;
        this.admin = admin;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (seedAdmin.execute(admin.email(), admin.password(), admin.fullName())) {
            log.info("Created admin account {}", admin.email());
        } else {
            log.info("Admin account {} already exists", admin.email());
        }
    }
}
