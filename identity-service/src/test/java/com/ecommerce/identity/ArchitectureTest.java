package com.ecommerce.identity;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.library.Architectures.layeredArchitecture;

/**
 * Enforces the Clean Architecture rules from plan.md section 3.
 */
@AnalyzeClasses(packages = "com.ecommerce.identity", importOptions = ImportOption.DoNotIncludeTests.class)
class ArchitectureTest {

    @ArchTest
    static final ArchRule layers = layeredArchitecture()
            .consideringOnlyDependenciesInLayers()
            .withOptionalLayers(true)
            .layer("Api").definedBy("com.ecommerce.identity.api..")
            .layer("Application").definedBy("com.ecommerce.identity.application..")
            .layer("Domain").definedBy("com.ecommerce.identity.domain..")
            .layer("Infrastructure").definedBy("com.ecommerce.identity.infrastructure..")
            .whereLayer("Api").mayNotBeAccessedByAnyLayer()
            .whereLayer("Infrastructure").mayNotBeAccessedByAnyLayer()
            .whereLayer("Application").mayOnlyBeAccessedByLayers("Api", "Infrastructure")
            .whereLayer("Domain").mayOnlyBeAccessedByLayers("Application", "Infrastructure", "Api");

    @ArchTest
    static final ArchRule controllersDoNotUseRepositories = noClasses()
            .that().resideInAPackage("com.ecommerce.identity.api..")
            .should().dependOnClassesThat()
            .resideInAnyPackage("com.ecommerce.identity.domain.repository..", "com.ecommerce.identity.infrastructure.persistence..",
                    "org.springframework.data.repository..")
            .allowEmptyShould(true);

    @ArchTest
    static final ArchRule domainIsFrameworkIndependent = noClasses()
            .that().resideInAPackage("com.ecommerce.identity.domain..")
            .should().dependOnClassesThat()
            .resideInAnyPackage("org.springframework.web..", "org.springframework.kafka..",
                    "org.springframework.cloud..", "com.ecommerce.identity.api..", "com.ecommerce.identity.infrastructure..")
            .allowEmptyShould(true);
}
