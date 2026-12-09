# syntax=docker/dockerfile:1
# identity-service (:8081). Build context = repo root (needs the parent pom and common-security):
#   docker build -f identity-service/Dockerfile -t ecommerce/identity-service .
# Normally built by `docker compose up --build`. Tests are skipped here: run `mvnw clean package` before.

FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /src
COPY mvnw pom.xml ./
COPY .mvn .mvn
# Every module pom must exist for the reactor to load, even the ones not built here.
COPY common-security/pom.xml common-security/
COPY api-gateway/pom.xml api-gateway/
COPY identity-service/pom.xml identity-service/
COPY order-service/pom.xml order-service/
COPY payment-service/pom.xml payment-service/
COPY common-security/src common-security/src
COPY identity-service/src identity-service/src
# ~/.m2 (Maven itself + dependencies) is a BuildKit cache shared by every service build.
RUN --mount=type=cache,id=ecommerce-m2,target=/root/.m2,sharing=locked \
    sh mvnw -B -q -pl identity-service -am -DskipTests package \
 && cp identity-service/target/identity-service-*.jar /src/app.jar

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=build /src/app.jar app.jar
USER app
EXPOSE 8081
# Heap sized from the container memory limit (mem_limit in docker-compose.yml).
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75"
HEALTHCHECK --interval=10s --timeout=3s --start-period=60s --retries=10 \
  CMD wget -qO /dev/null http://localhost:8081/actuator/health || exit 1
ENTRYPOINT ["java", "-jar", "app.jar"]
