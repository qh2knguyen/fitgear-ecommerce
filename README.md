# E-Commerce Microservices

Bài final Java Fasttrack: Identity / Order / Payment, JWT, Clean Architecture + DDD, Saga qua Kafka, Resilience4j, JMeter.
Kế hoạch và tiến độ: [plan.md](plan.md). Thiết kế: [docs/](docs/).

> README đầy đủ (chạy toàn hệ thống bằng 1 lệnh, tài khoản mẫu, JMeter) sẽ hoàn thiện ở M7.

## Yêu cầu

- JDK 21+ (dự án build với `--release 21`)
- Docker Desktop (Postgres, Kafka, Kafka UI)
- Maven: không cần cài, dùng `mvnw` / `mvnw.cmd`

## Chạy local (giai đoạn M0)

```bash
# 1. Biến môi trường: dùng chung cho docker compose và các service
cp .env.example .env        # rồi đặt DB_PASSWORD, JWT_SECRET

# 2. Hạ tầng
docker compose up -d        # Postgres :5433 (3 DB), Kafka :9092, Kafka UI http://localhost:8090

# 3. Build + test (gồm test kiến trúc ArchUnit)
./mvnw clean package        # Windows: mvnw.cmd clean package

# 4. Chạy từng service (chạy từ thư mục gốc repo để đọc được .env)
java -jar identity-service/target/identity-service-0.0.1-SNAPSHOT.jar   # :8081
java -jar order-service/target/order-service-0.0.1-SNAPSHOT.jar         # :8082
java -jar payment-service/target/payment-service-0.0.1-SNAPSHOT.jar     # :8083
```

Kiểm tra: `http://localhost:808{1,2,3}/actuator/health` và `/swagger-ui.html`.

## Cấu trúc

```
common-security/   JWT, JwtAuthFilter, SecurityConfig dùng chung (M1)
identity-service/  đăng ký, đăng nhập, cấp + xác thực JWT
order-service/     sản phẩm, đơn hàng (CQRS nhẹ), Saga
payment-service/   thanh toán giả lập, hoàn tiền
docker/            script init Postgres
docs/              kiến trúc, API, event, wireframe
```

Mỗi service: `domain` / `application` / `infrastructure` / `api`. Quy tắc phụ thuộc được kiểm tra bằng
`ArchitectureTest` (ArchUnit) trong từng service.
