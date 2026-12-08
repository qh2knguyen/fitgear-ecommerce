# E-Commerce Microservices

Bài final Java Fasttrack: **FitGear**, shop đồ gym, fitness, sport (quần áo, giày, dụng cụ tập, phụ kiện).
Identity / Order / Payment, JWT, Clean Architecture + DDD, Saga qua Kafka, Resilience4j, JMeter.
Kế hoạch và tiến độ: [plan.md](plan.md). Thiết kế: [docs/](docs/).

> README đầy đủ (chạy toàn hệ thống bằng 1 lệnh, tài khoản mẫu, JMeter) sẽ hoàn thiện ở M7.

## Yêu cầu

- JDK 21+ (dự án build với `--release 21`)
- Docker Desktop (Postgres, Kafka, Kafka UI)
- Maven: không cần cài, dùng `mvnw` / `mvnw.cmd`

## Chạy local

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
java -jar api-gateway/target/api-gateway-0.0.1-SNAPSHOT.jar             # :8080
```

Kiểm tra: `http://localhost:808{1,2,3}/actuator/health` và `/swagger-ui.html`.

Frontend chỉ gọi Gateway `http://localhost:8080` (route theo prefix, CORS cho `http://localhost:5173`, chặn `/auth/validate`):
xem [docs/api.md](docs/api.md). Gateway không kiểm tra JWT, mỗi service tự kiểm tra.

## Bảo mật (M1)

- Đăng ký/đăng nhập ở identity-service: Swagger `http://localhost:8081/swagger-ui.html`.
  Login trả `accessToken`; bấm **Authorize** trong Swagger, dán token (không cần chữ `Bearer`).
- Mọi API trừ `POST /auth/register`, `POST /auth/login`, Swagger và `/actuator/health` cần JWT: thiếu/sai token → 401, sai role → 403.
- Tài khoản ADMIN tạo sẵn khi khởi động: `admin@ecommerce.local` / `Admin@12345` (đổi bằng `ADMIN_EMAIL`, `ADMIN_PASSWORD` trong `.env`).
- Postman: import [postman/ecommerce.postman_collection.json](postman/ecommerce.postman_collection.json), chạy lần lượt từ trên xuống.

## Saga qua Kafka (M3)

- `POST /orders` trả `201 PENDING`; Payment đọc `order.created`, thanh toán giả lập, publish `payment.succeeded`/`payment.failed`;
  Order đọc kết quả và chuyển đơn sang `PAID`/`FAILED` (thường dưới 1 giây).
- Hủy đơn `PAID` → `order.cancelled` → Payment hoàn tiền (`REFUNDED`). Hủy khi Payment chưa xử lý → payment `CANCELLED`, không thu tiền.
- Xem event: Kafka UI `http://localhost:8090`. Postman: folder **Saga (M3)**.
- Ép kết quả khi demo: `PAYMENT_FAILURE_RATE=0` (luôn thành công) hoặc `1` (luôn thất bại) trong `.env`, khởi động lại payment-service.
- Thiết kế: [docs/events.md](docs/events.md), lý do chọn Kafka: [docs/async.md](docs/async.md).

## Cấu trúc

```
common-security/   JWT, JwtAuthFilter, SecurityConfig, xử lý lỗi dùng chung
api-gateway/       Spring Cloud Gateway (:8080): route tới 3 service, CORS
identity-service/  đăng ký, đăng nhập, cấp + xác thực JWT
order-service/     sản phẩm (danh mục, size), đơn hàng (CQRS nhẹ), Saga
payment-service/   thanh toán giả lập, hoàn tiền
docker/            script init Postgres
docs/              kiến trúc, API, event, async, wireframe
postman/           Postman collection
```

Mỗi service: `domain` / `application` / `infrastructure` / `api`. Quy tắc phụ thuộc được kiểm tra bằng
`ArchitectureTest` (ArchUnit) trong từng service.
