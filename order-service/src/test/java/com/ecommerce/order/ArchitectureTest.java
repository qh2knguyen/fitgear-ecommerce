package com.ecommerce.order;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.library.Architectures.layeredArchitecture;

/**
 * Enforces the Clean Architecture rules from plan.md section 3.
 */
@AnalyzeClasses(packages = "com.ecommerce.order", importOptions = ImportOption.DoNotIncludeTests.class)
class ArchitectureTest {

    @ArchTest
    static final ArchRule layers = layeredArchitecture()
            .consideringOnlyDependenciesInLayers()
            .withOptionalLayers(true)
            .layer("Api").definedBy("com.ecommerce.order.api..")
            .layer("Application").definedBy("com.ecommerce.order.application..")
            .layer("Domain").definedBy("com.ecommerce.order.domain..")
            .layer("Infrastructure").definedBy("com.ecommerce.order.infrastructure..")
            .whereLayer("Api").mayNotBeAccessedByAnyLayer()
            .whereLayer("Infrastructure").mayNotBeAccessedByAnyLayer()
            .whereLayer("Application").mayOnlyBeAccessedByLayers("Api", "Infrastructure")
            .whereLayer("Domain").mayOnlyBeAccessedByLayers("Application", "Infrastructure", "Api");

    @ArchTest
    static final ArchRule controllersDoNotUseRepositories = noClasses()
            .that().resideInAPackage("com.ecommerce.order.api..")
            .should().dependOnClassesThat()
            .resideInAnyPackage("com.ecommerce.order.domain.repository..", "com.ecommerce.order.infrastructure.persistence..",
                    "org.springframework.data.repository..")
            .allowEmptyShould(true);

    @ArchTest
    static final ArchRule domainIsFrameworkIndependent = noClasses()
            .that().resideInAPackage("com.ecommerce.order.domain..")
            .should().dependOnClassesThat()
            .resideInAnyPackage("org.springframework.web..", "org.springframework.kafka..",
                    "org.springframework.cloud..", "com.ecommerce.order.api..", "com.ecommerce.order.infrastructure..")
            .allowEmptyShould(true);
}
