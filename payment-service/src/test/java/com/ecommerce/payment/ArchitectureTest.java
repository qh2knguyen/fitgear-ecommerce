package com.ecommerce.payment;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.library.Architectures.layeredArchitecture;

/**
 * Enforces the Clean Architecture rules from plan.md section 3.
 */
@AnalyzeClasses(packages = "com.ecommerce.payment", importOptions = ImportOption.DoNotIncludeTests.class)
class ArchitectureTest {

    @ArchTest
    static final ArchRule layers = layeredArchitecture()
            .consideringOnlyDependenciesInLayers()
            .withOptionalLayers(true)
            .layer("Api").definedBy("com.ecommerce.payment.api..")
            .layer("Application").definedBy("com.ecommerce.payment.application..")
            .layer("Domain").definedBy("com.ecommerce.payment.domain..")
            .layer("Infrastructure").definedBy("com.ecommerce.payment.infrastructure..")
            .whereLayer("Api").mayNotBeAccessedByAnyLayer()
            .whereLayer("Infrastructure").mayNotBeAccessedByAnyLayer()
            .whereLayer("Application").mayOnlyBeAccessedByLayers("Api", "Infrastructure")
            .whereLayer("Domain").mayOnlyBeAccessedByLayers("Application", "Infrastructure", "Api");

    @ArchTest
    static final ArchRule controllersDoNotUseRepositories = noClasses()
            .that().resideInAPackage("com.ecommerce.payment.api..")
            .should().dependOnClassesThat()
            .resideInAnyPackage("com.ecommerce.payment.domain.repository..", "com.ecommerce.payment.infrastructure.persistence..",
                    "org.springframework.data.repository..")
            .allowEmptyShould(true);

    @ArchTest
    static final ArchRule domainIsFrameworkIndependent = noClasses()
            .that().resideInAPackage("com.ecommerce.payment.domain..")
            .should().dependOnClassesThat()
            .resideInAnyPackage("org.springframework..", "jakarta.persistence..",
                    "com.ecommerce.payment.api..", "com.ecommerce.payment.infrastructure..")
            .allowEmptyShould(true);

    /** Kafka is an adapter: use cases publish through PaymentEventPublisher and are called by listeners. */
    @ArchTest
    static final ArchRule messagingOnlyInInfrastructure = noClasses()
            .that().resideOutsideOfPackage("com.ecommerce.payment.infrastructure..")
            .should().dependOnClassesThat()
            .resideInAnyPackage("org.apache.kafka..", "org.springframework.kafka..")
            .allowEmptyShould(true);
}
