# FitGear: E-Commerce Microservices

Bài final Java Fasttrack: **FitGear**, shop đồ gym, fitness, sport (quần áo, giày, dụng cụ tập, phụ kiện).

- 3 microservice Spring Boot: **Identity** (đăng ký, đăng nhập, JWT), **Order** (sản phẩm, đơn hàng), **Payment** (thanh toán giả lập, hoàn tiền)
- **API Gateway** (Spring Cloud Gateway) là cổng duy nhất của frontend
- **Frontend** React + TypeScript (Tailwind CSS, shadcn/ui), phục vụ bằng Nginx
- Clean Architecture + DDD, CQRS nhẹ ở Order, Saga qua **Kafka**, Circuit Breaker **Resilience4j**, kiểm thử tải **JMeter**
- Mỗi service một database PostgreSQL, migration bằng Flyway

Kế hoạch và tiến độ: [plan.md](plan.md). Thiết kế: [docs/](docs/) (bắt đầu từ [docs/architecture.md](docs/architecture.md)).

## 1. Yêu cầu môi trường

| Mục đích | Cần cài |
| --- | --- |
| Chạy toàn hệ thống | **Docker Desktop** (Compose v2), cấp cho Docker ít nhất **4 GB RAM**. Không cần JDK, Node, Maven |
| Phát triển, chạy test | JDK 21+ (build với `--release 21`), Node.js 22+ (frontend). Maven không cần cài: dùng `mvnw` / `mvnw.cmd` |
| Kiểm thử API / tải | Postman, Apache JMeter 5.6+ |

## 2. Chạy toàn hệ thống bằng 1 lệnh

Từ thư mục gốc repo:

```powershell
docker compose up -d --build
```

Lần đầu Docker build 5 image (Maven và npm tải thư viện) mất khoảng 4–6 phút, rồi chờ các service khởi động khoảng 2 phút.
Thêm `--wait` để lệnh chỉ trả về khi mọi container đã **healthy**. Kiểm tra:

```powershell
docker compose ps
```

Kết quả mong đợi: 8 container `Up`, các service có `(healthy)`. Mở **http://localhost:3000**.

Không cần file `.env`: `docker-compose.yml` có giá trị mặc định cho demo (mật khẩu DB, `JWT_SECRET`, tài khoản admin).
Muốn đổi thì tạo `.env` (mục 6).

Dừng và dọn:

```powershell
docker compose down      # dừng, giữ dữ liệu (volume postgres-data, kafka-data)
docker compose down -v   # dừng và xoá toàn bộ dữ liệu
```

### URL và cổng

| Thành phần | URL trên máy | Ghi chú |
| --- | --- | --- |
| **Frontend** | http://localhost:3000 | Nginx: bản build tĩnh + chuyển `/api/*` tới Gateway |
| API Gateway | http://localhost:8080 | route theo prefix: `/auth`, `/users` → Identity; `/products`, `/orders`, `/admin/orders` → Order; `/payments` → Payment |
| Identity Service | http://localhost:8081/swagger-ui.html | |
| Order Service | http://localhost:8082/swagger-ui.html | trạng thái Circuit Breaker: `/actuator/circuitbreakers` |
| Payment Service | http://localhost:8083/swagger-ui.html | |
| Kafka UI | http://localhost:8090 | xem topic `order.*`, `payment.*` và message |
| PostgreSQL | `localhost:5433` | 3 database `identity_db`, `order_db`, `payment_db` (user/mật khẩu mặc định `ecommerce` / `ecommerce`) |
| Kafka | `localhost:9092` | trong mạng Docker: `kafka:29092` |

Health của mỗi service: `/actuator/health`.

### Tài khoản mẫu

| Vai trò | Email | Mật khẩu | Ghi chú |
| --- | --- | --- | --- |
| ADMIN | `admin@ecommerce.local` | `Admin@12345` | tạo sẵn khi Identity khởi động (`ADMIN_EMAIL`, `ADMIN_PASSWORD`) |
| CUSTOMER | tự đăng ký ở http://localhost:3000/register | | Postman tự đăng ký `alice@example.com` / `Secret123` |

Khách hàng mua hàng ở trang Sản phẩm (`/`) và xem đơn ở `/orders`. Admin vào `/admin/orders` xem mọi đơn.
Đăng nhập sai vai trò sẽ thấy trang 403.

### Luồng demo nhanh

1. Đăng ký, đăng nhập → trang Sản phẩm (12 sản phẩm, 4 danh mục; quần áo, giày, găng tay phải chọn size).
2. Thêm vào giỏ, chọn phương thức thanh toán, **Đặt hàng** → trang chi tiết đơn ở trạng thái `PENDING`.
3. Saga chạy qua Kafka: Payment thanh toán giả lập (mặc định 20% thất bại), đơn tự chuyển `PAID` hoặc `FAILED` trong khoảng 1 giây.
4. **Hủy đơn** `PAID` → `CANCELLED`, Payment hoàn tiền (`REFUNDED`).
5. Xem event trên Kafka UI: topic `order.created`, `payment.succeeded`, `payment.failed`, `order.cancelled`.

Đơn đầu tiên sau khi khởi động có thể mất vài giây (JVM còn "nguội", Kafka producer khởi tạo lần đầu); từ đơn thứ hai trở đi dưới 1 giây.

Ép kết quả thanh toán khi demo: đặt `PAYMENT_FAILURE_RATE=0` (luôn thành công) hoặc `1` (luôn thất bại) trong `.env`, rồi

```powershell
docker compose up -d payment-service
```

## 3. Postman

Import [postman/ecommerce.postman_collection.json](postman/ecommerce.postman_collection.json), chạy bằng Collection Runner
từ trên xuống (request đăng nhập tự lưu token, "Create order" lưu `orderId`). Các folder:

| Folder | Nội dung |
| --- | --- |
| Identity | đăng ký, đăng nhập (customer, admin), 401 sai mật khẩu / thiếu token, 403 sai role |
| Order | sản phẩm theo danh mục, tạo đơn (400, 403, 404), đơn của tôi, chi tiết (kèm payment qua Feign), admin xem mọi đơn, hủy (403, 409) |
| Payment | thông tin thanh toán của đơn |
| Saga (M3) | tạo đơn → chờ Saga → `PAID`/`FAILED` → hủy → `REFUNDED` |
| Gateway (M5) | cùng API qua :8080, `/auth/validate` bị chặn (404), CORS preflight |
| Circuit breaker (M4) | bật lỗi Payment 30 s → Order trả fallback, mạch `paymentService` `OPEN` → tắt lỗi |

Collection gọi thẳng cổng 8081–8083 và Gateway 8080, chạy được cả với Docker Compose lẫn khi chạy service bằng `java -jar`.

## 4. JMeter: Circuit Breaker dưới tải

Kịch bản [jmeter/circuit-breaker.jmx](jmeter/circuit-breaker.jmx): 100 users, ramp-up 10 s, loop 20, gọi `GET /orders/{id}`;
giữa chừng bật lỗi chậm ở Payment 15 s để mạch đi đủ `CLOSED → OPEN → HALF_OPEN → CLOSED`.
Chi tiết và kết quả lần chạy thật: [docs/circuit-breaker.md](docs/circuit-breaker.md).

Với hệ thống chạy bằng Docker Compose:

```powershell
# 1. Tắt log từng request của Feign để dòng [CB] dễ đọc: thêm vào .env rồi tạo lại order-service
#    FEIGN_LOG_LEVEL=INFO
docker compose up -d order-service

# 2. Chạy JMeter không GUI, kèm báo cáo HTML (thư mục -o phải chưa tồn tại)
jmeter -n -t jmeter/circuit-breaker.jmx -l jmeter/results/cb.jtl -e -o jmeter/results/report

# 3. Các lần chuyển trạng thái
docker compose logs order-service | Select-String "\[CB\]"
Invoke-RestMethod http://localhost:8082/actuator/circuitbreakerevents/paymentService/state_transition | ConvertTo-Json -Depth 5
```

Báo cáo HTML: `jmeter/results/report/index.html`. Thử nhẹ trước: thêm `-Jusers=10 -Jloops=30`.

## 5. Phát triển (chạy service ngoài Docker)

```powershell
# 1. Biến môi trường dùng chung cho docker compose và các service
Copy-Item .env.example .env          # rồi đặt DB_PASSWORD, JWT_SECRET

# 2. Chỉ hạ tầng
docker compose up -d postgres kafka kafka-ui

# 3. Build + test (gồm test kiến trúc ArchUnit)
.\mvnw.cmd clean package

# 4. Chạy từng service, từ thư mục gốc repo để đọc được .env
java -jar identity-service/target/identity-service-0.0.1-SNAPSHOT.jar   # :8081
java -jar order-service/target/order-service-0.0.1-SNAPSHOT.jar         # :8082
java -jar payment-service/target/payment-service-0.0.1-SNAPSHOT.jar     # :8083
java -jar api-gateway/target/api-gateway-0.0.1-SNAPSHOT.jar             # :8080

# 5. Frontend: http://localhost:5173, Vite proxy /api → Gateway :8080
cd frontend; npm install; npm run dev
```

Cổng 8080–8083 trùng với container: dừng container cùng tên trước (`docker compose stop api-gateway order-service`…)
hoặc chỉ chạy hạ tầng như bước 2. Thêm về frontend: [frontend/README.md](frontend/README.md).

## 6. Cấu hình (`.env`, tuỳ chọn)

`docker compose` đọc `.env` ở thư mục gốc (mẫu: [.env.example](.env.example)). Biến hay dùng:

| Biến | Mặc định (Docker) | Ý nghĩa |
| --- | --- | --- |
| `DB_USERNAME`, `DB_PASSWORD` | `ecommerce` / `ecommerce` | tài khoản PostgreSQL |
| `DB_PORT` | `5433` | cổng Postgres **trên máy** (trong Docker luôn là `postgres:5432`) |
| `JWT_SECRET` | khoá demo | Base64 của ≥ 32 byte, dùng chung mọi service. Tạo: `openssl rand -base64 48` |
| `JWT_EXPIRATION_MS` | `3600000` | hạn token (1 giờ) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | `admin@ecommerce.local` / `Admin@12345` | tài khoản admin tạo khi khởi động |
| `PAYMENT_FAILURE_RATE` | `0.2` | tỉ lệ thanh toán thất bại (0–1) |
| `PAYMENT_SIMULATE_DELAY_MS` | `0` | làm chậm xử lý thanh toán (consumer Kafka) |
| `FEIGN_LOG_LEVEL` | `DEBUG` | `INFO` để tắt log từng lời gọi Feign của Order |
| `FRONTEND_PORT` | `3000` | cổng frontend trên máy |

Đổi `DB_USERNAME`/`DB_PASSWORD` sau khi volume Postgres đã được tạo thì phải `docker compose down -v` (Postgres chỉ tạo
tài khoản ở lần khởi động đầu tiên).

## 7. Xử lý sự cố

| Hiện tượng | Cách xử lý |
| --- | --- |
| `port is already allocated` | cổng 3000, 5433, 8080–8083, 8090, 9092 đang bị chiếm (thường là service đang chạy bằng `java -jar` hoặc `npm run dev`). Tắt chương trình đó, hoặc đổi `FRONTEND_PORT`/`DB_PORT` |
| Container bị `Exited (137)` | thiếu RAM: tăng bộ nhớ cho Docker Desktop (WSL2: `memory=6GB` trong `%UserProfile%\.wslconfig`, rồi `wsl --shutdown`) |
| Đăng nhập báo "Yêu cầu không hợp lệ" ở frontend | Gateway chặn CORS: request phải đi qua `/api` của Nginx (cùng origin). Không đổi `VITE_API_BASE_URL` khi build |
| Đơn đứng `PENDING` lâu | xem `docker compose logs payment-service`; Kafka UI → Consumers, lag phải về 0 |
| Xem log một service | `docker compose logs -f order-service` |

## 8. Cấu trúc

```
common-security/   JWT, JwtAuthFilter, SecurityConfig, xử lý lỗi dùng chung (auto-config)
api-gateway/       Spring Cloud Gateway (:8080): route tới 3 service, CORS, chặn /auth/validate
identity-service/  đăng ký, đăng nhập, cấp + xác thực JWT
order-service/     sản phẩm (danh mục, size), đơn hàng (CQRS nhẹ), Saga, Feign + Circuit Breaker
payment-service/   thanh toán giả lập, hoàn tiền, cờ giả lập lỗi cho demo
frontend/          React SPA, Dockerfile (Node build → Nginx), nginx.conf
docker/            script init Postgres (tạo 3 database)
docs/              kiến trúc, API, event, async, circuit breaker, thiết kế UI, kịch bản video
postman/           Postman collection
jmeter/            kịch bản JMeter
```

Mỗi service: `domain` / `application` / `infrastructure` / `api`. Quy tắc phụ thuộc được kiểm tra bằng `ArchitectureTest`
(ArchUnit) trong từng service. Dockerfile của service Java nằm trong thư mục module, build context là thư mục gốc
(cần pom cha và `common-security`); image build bỏ qua test, test chạy bằng `mvnw clean package`.

### Tài liệu

| Tài liệu | Nội dung |
| --- | --- |
| [docs/architecture.md](docs/architecture.md) | sơ đồ tổng thể, cổng, Clean Architecture, state machine Order |
| [docs/api.md](docs/api.md) | bảng API, format request/response, mã lỗi |
| [docs/events.md](docs/events.md), [docs/async.md](docs/async.md) | event Kafka, Saga, vì sao chọn Kafka |
| [docs/circuit-breaker.md](docs/circuit-breaker.md) | Resilience4j, JMeter, kết quả chạy |
| [docs/design/](docs/design/) | design system FitGear, thiết kế từng trang |
| [docs/video-script.md](docs/video-script.md) | kịch bản video demo 4 phần |
