# plan.md – Bài final Java Fasttrack: E-Commerce Microservices

> Deadline nộp bài: **25/12/2026** (nhắm nộp sớm 23/12). Bắt đầu: 29/11/2026.
> Bản kế hoạch gốc (có sơ đồ): https://claude.ai/artifact/9qrx1bFB338HunNKDnFbvA

## 0. Hướng dẫn cho Claude Code

- Làm **lần lượt từng milestone** (M0 → M9). Không bắt đầu milestone sau khi milestone trước chưa đạt "Tiêu chí xong".
- Mỗi lần bắt đầu phiên làm việc: đọc file này, tìm milestone đầu tiên còn ô `[ ]`, làm tiếp từ đó.
- Xong một task thì đổi `[ ]` thành `[x]` ngay trong file này.
- Cuối mỗi milestone: chạy build + test, commit, gắn git tag (ví dụ `m1-identity`).
- Luôn tuân thủ mục **3. Quy ước bắt buộc**. Đây là tiêu chí chấm điểm, không được phá vỡ để chạy nhanh hơn.
- Phần nào ghi "(tuỳ chọn)" chỉ làm khi các phần bắt buộc đã xong.
- Khi gặp dấu hiệu trong mục **6. Rủi ro**, áp dụng phương án lùi thay vì cố tiếp.

## 1. Yêu cầu đề bài (tóm tắt)

Hệ thống E-Commerce cho phép: đăng ký, đăng nhập, tạo đơn hàng, thanh toán, theo dõi trạng thái đơn.
Lĩnh vực (chốt 06/12): shop **FitGear** bán đồ gym, fitness, sport; sản phẩm có danh mục (`APPAREL`, `FOOTWEAR`, `EQUIPMENT`, `ACCESSORIES`) và size.

| Hạng mục | Yêu cầu |
| --- | --- |
| Microservices | Identity (đăng ký, đăng nhập, cấp + xác thực JWT), Order (tạo, xem danh sách, xem chi tiết, hủy), Payment (xử lý, trả SUCCESS/FAILED) |
| Frontend | Giao diện web cho đủ luồng chính (yêu cầu bổ sung, không có trong đề gốc) |
| Security | Spring Security, JWT, phân quyền ROLE_ADMIN / ROLE_CUSTOMER; mọi API nghiệp vụ cần JWT |
| Giao tiếp | Tối thiểu Order ↔ Payment và Order ↔ Identity, qua OpenFeign |
| Clean Architecture + DDD | Tầng domain / application / infrastructure / api. Controller KHÔNG gọi Repository |
| Pattern | Saga (bắt buộc chọn ≥ 1; dự án này dùng Saga qua Kafka + CQRS nhẹ ở Order) |
| Bất đồng bộ | ≥ 1 service xử lý async (Kafka consumer) |
| Circuit Breaker | Resilience4j cho các lời gọi Feign |
| Load test | JMeter: chứng minh CLOSED → OPEN → HALF_OPEN → CLOSED |
| Bài nộp | Source code (build + chạy được, có README) lên SharePoint + video demo 4 phần |

## 2. Kiến trúc và tech stack

- Java 21, Spring Boot 3.x, Maven multi-module
- Spring Security, JWT (jjwt), BCrypt
- PostgreSQL (mỗi service 1 database: `identity_db`, `order_db`, `payment_db`; chung 1 container), Flyway
- OpenFeign, Resilience4j, Spring Boot Actuator
- Kafka (KRaft, 1 broker) + Kafka UI
- Spring Cloud Gateway (cổng duy nhất cho frontend, cấu hình CORS)
- Frontend: React 18 + Vite + TypeScript, React Router, Axios, TanStack Query, Tailwind CSS 4 + shadcn/ui, lucide-react
- Thiết kế UI: Claude Code + skill UI UX Pro Max (`.claude/skills/ui-ux-pro-max`), design system lưu ở `docs/design/design-system/fitgear/`
- Docker + Docker Compose (frontend build tĩnh, phục vụ bằng Nginx)
- springdoc-openapi (Swagger UI), Postman collection, JMeter
- (Tuỳ chọn) Prometheus + Grafana

### Cấu trúc repo

```
ecommerce/
├── pom.xml                  # parent
├── common-security/         # JWT util, JwtAuthFilter, SecurityConfig dùng chung
├── api-gateway/
├── identity-service/
├── order-service/
├── payment-service/
├── frontend/                # React + Vite
├── jmeter/                  # file .jmx
├── docker-compose.yml
├── postman/
└── README.md
```

### Cấu trúc package mỗi service

```
src/main/java/<base>/
├── domain/          entity, repository (interface), event
├── application/     usecase, command, query
├── infrastructure/  persistence (JPA impl), messaging (Kafka), external (Feign)
└── api/             controller, dto
```

### Luồng nghiệp vụ (Saga choreography)

1. User đăng ký/đăng nhập ở Identity → nhận JWT.
2. `POST /orders` (kèm JWT): Order gọi Identity qua Feign xác thực user → lưu đơn `PENDING` → publish `OrderCreatedEvent`.
3. Payment consume `OrderCreatedEvent` (async) → xử lý giả lập → publish `PaymentSucceededEvent` hoặc `PaymentFailedEvent`.
4. Order consume kết quả → cập nhật `PAID` hoặc `FAILED`.
5. Hủy đơn đã thanh toán → Order publish `OrderCancelledEvent` → Payment hoàn tiền (bước bù trừ).
6. `GET /orders/{id}` gọi Payment qua Feign lấy thông tin thanh toán, bọc Circuit Breaker `paymentService`. Đây là endpoint JMeter bắn tải.

Payment có cấu hình `payment.simulate-delay-ms` và `payment.failure-rate` để bật chế độ chậm/lỗi khi demo, không cần sửa code.

### API đề xuất (chốt ở M0, có thể chỉnh)

| Service | Method + Path | Role |
| --- | --- | --- |
| Identity | `POST /auth/register` | public |
| Identity | `POST /auth/login` | public |
| Identity | `GET /auth/validate` | service nội bộ |
| Identity | `GET /users/me` | CUSTOMER, ADMIN |
| Order | `GET /products?category=` (dữ liệu mẫu seed sẵn, có danh mục và size) | CUSTOMER, ADMIN |
| Order | `POST /orders` | CUSTOMER |
| Order | `GET /orders` (của mình) | CUSTOMER |
| Order | `GET /orders/{id}` | CUSTOMER (chủ đơn), ADMIN |
| Order | `POST /orders/{id}/cancel` | CUSTOMER (chủ đơn), ADMIN |
| Order | `GET /admin/orders` | ADMIN |
| Payment | `GET /payments/order/{orderId}` | service nội bộ, ADMIN |

### Kafka topics / events

| Topic | Event | Producer → Consumer |
| --- | --- | --- |
| `order.created` | OrderCreatedEvent { orderId, userId, amount, paymentMethod } | Order → Payment |
| `payment.succeeded` | PaymentSucceededEvent { orderId, paymentId } | Payment → Order |
| `payment.failed` | PaymentFailedEvent { orderId, reason } | Payment → Order |
| `order.cancelled` | OrderCancelledEvent { orderId } | Order → Payment |

Trạng thái Order: `PENDING → PAID | FAILED`, `PENDING | PAID → CANCELLED`. Quy tắc chuyển trạng thái nằm trong aggregate `Order` (domain).

## 3. Quy ước bắt buộc

- Controller chỉ gọi use case / command handler / query handler. Không inject Repository vào Controller.
- Repository là interface ở `domain`; implementation JPA ở `infrastructure/persistence`.
- Entity domain không phụ thuộc DTO hay annotation web.
- Order tách Command (`CreateOrderCommand`, `CancelOrderCommand`) và Query (`GetOrderDetailQuery`, `GetOrderHistoryQuery`).
- Feign client nằm ở `infrastructure/external`, có `RequestInterceptor` chuyển tiếp header `Authorization`.
- Mọi lời gọi Feign có Circuit Breaker + fallback.
- Consumer Kafka phải idempotent theo `orderId`.
- JWT secret và cấu hình kết nối đọc từ biến môi trường, không hard-code.
- Global exception handler, response lỗi thống nhất `{ code, message, timestamp }`.

## 4. Timeline

| Mốc | Thời gian | Output phải có |
| --- | --- | --- |
| M0 Thiết kế + setup | 29/11 – 30/11 | Sơ đồ kiến trúc, bảng API, bảng event, wireframe 6 màn hình, repo multi-module chạy được, Compose lên DB + Kafka |
| M1 Identity + Security | 1/12 – 3/12 | Register/login/validate chạy trên Swagger, 401/403 đúng, unit test |
| M2 Order + Payment | 4/12 – 8/12 | 4 API Order + `/products` + API Payment chạy với JWT, đúng Clean Architecture |
| M3 Saga + async | 9/12 – 11/12 | Luồng PENDING → PAID/FAILED tự động qua Kafka, thấy event trên Kafka UI |
| M4 Circuit Breaker + JMeter | 12/12 – 13/12 | File `.jmx`, log/dashboard đủ CLOSED → OPEN → HALF_OPEN → CLOSED |
| M5 Frontend + Gateway | 14/12 – 18/12 | Toàn bộ luồng chạy trên giao diện, không cần Postman |
| M6 Tích hợp + code freeze | 19/12 – 20/12 | 1 lệnh `docker compose up` chạy cả hệ thống lẫn frontend trên máy sạch |
| M7 Tài liệu | 21/12 | README đầy đủ, kịch bản video 4 phần |
| M8 Quay video | 22/12 | Video hoàn chỉnh |
| M9 Buffer + nộp | 23/12 – 25/12 | Source + video trên SharePoint, link mở được |

## 5. Checklist chi tiết

### M0. Thiết kế và setup (29–30/11)

- [x] Vẽ sơ đồ kiến trúc (3 service, gateway, frontend, Kafka, 3 database) vào `docs/`
- [x] Chốt bảng API và format request/response (mục 2)
- [x] Chốt bảng event Kafka và payload
- [x] Vẽ state machine Order
- [x] Phác thảo 6 màn hình frontend
- [x] Tạo Maven multi-module: `common-security`, `identity-service`, `order-service`, `payment-service`
- [x] Tạo khung package domain / application / infrastructure / api cho 3 service
- [x] `docker-compose.yml`: PostgreSQL (3 DB), Kafka, Kafka UI
- Ghi chú M0 (30/11): build pass; 3 service khởi động và kết nối DB được (thử với Postgres tạm ở cổng 5433). Máy chưa có Docker nên `docker compose up` chưa được chạy thử.
- **Tiêu chí xong:** ✅ `mvnw clean package` pass; `docker compose up` lên Postgres (3 DB), Kafka, Kafka UI; 3 service khởi động và kết nối được Postgres trong Docker; dữ liệu còn sau khi restart. Đã kiểm tra 30/11/2026. Tag `m0-setup`.

### M1. Identity + Security (1–3/12)

- [x] Entity `User`, `Role`; repository interface ở domain, JPA impl ở infrastructure
- [x] Use case Register (BCrypt), Login (JWT chứa userId, roles, exp)
- [x] Endpoint `/auth/validate` cho service khác
- [x] Seed 1 tài khoản ADMIN
- [x] `common-security`: JwtAuthFilter, SecurityConfig, `@PreAuthorize`
- [x] Global exception handler
- [x] Unit test Register, Login
- [x] Bắt đầu Postman collection
- **Tiêu chí xong:** gọi được register/login trên Swagger; không token → 401; sai role → 403; test pass. Tag `m1-identity`.

### M2. Order + Payment cơ bản (4–8/12)

- [x] Aggregate `Order` + `OrderItem`, quy tắc chuyển trạng thái trong domain
- [x] Seed danh sách sản phẩm mẫu, API `GET /products`
- [x] Command + handler: `CreateOrderCommand`, `CancelOrderCommand`
- [x] Query + handler: `GetOrderDetailQuery`, `GetOrderHistoryQuery`
- [x] API Order: tạo, danh sách của mình, chi tiết, hủy; ADMIN xem tất cả
- [x] Feign Order → Identity, chuyển tiếp JWT
- [x] Entity `Payment`, use case `ProcessPayment` (SUCCESS/FAILED)
- [x] Feign Order → Payment lấy thông tin thanh toán
- [x] Rà soát: không Controller nào gọi Repository
- Ghi chú M2 (02/12): `mvnw clean package` pass, 98 test (ArchUnit siết domain không phụ thuộc Spring/JPA, Feign/Resilience4j chỉ ở infrastructure).
  - Đã làm trước một phần M4: hai Feign adapter có `@CircuitBreaker` (`identityService`, `paymentService`) + fallback, cấu hình số liệu của M4 trong `application.yml`, timeout Feign 2 s/3 s. M4 còn phải: log đổi trạng thái, actuator, cờ lỗi/chậm cho `GET` ở Payment, JMeter.
  - Event chỉ được ghi log (`LoggingOrderEventPublisher`); M3 thay bằng Kafka. Vì chưa có Kafka nên chưa có gì gọi `ProcessPayment`: `GET /payments/order/{id}` trả 404 và khối `payment` của đơn là `{ "available": true }` cho tới M3.
- **Tiêu chí xong:** toàn bộ API Order/Payment chạy với JWT qua Postman. Tag `m2-order`.

### M3. Saga + bất đồng bộ (9–11/12)

- [x] Producer `OrderCreatedEvent` sau khi lưu đơn
- [x] Consumer Payment xử lý và publish `PaymentSucceededEvent` / `PaymentFailedEvent`
- [x] Consumer Order cập nhật `PAID` / `FAILED`
- [x] `OrderCancelledEvent` + hoàn tiền ở Payment
- [x] Idempotent theo `orderId`
- [x] Test end-to-end luồng thành công và thất bại
- [x] Ghi `docs/async.md`: vì sao chọn Kafka consumer cho phần async
- Ghi chú M3 (02/12): code xong, `mvnw test` pass (Order 65, Payment 34 test; ArchUnit cấm Kafka ngoài infrastructure).
  - Order publish sau commit (`KafkaOrderEventPublisher`), consumer `PaymentEventsListener` → `PaymentResultCommandHandler`.
    Payment consumer `OrderEventsListener` → `ProcessPaymentUseCase` (publish kết quả, chờ ack) / `CancelPaymentUseCase` (hoàn tiền / ghi `CANCELLED`).
  - `OrderCancelledEvent` thêm `userId`, `amount`, `paymentMethod` (docs/events.md). Retry 3 lần → `<topic>.DLT`.
  - Postman: thêm folder **Saga (M3)**; sửa "Cancel order (owner)" chấp nhận 409 khi Saga đã FAILED, "Payment of order" chờ 2 s.
  - Đã chạy end-to-end (02/12): nhánh thành công (PAYMENT_FAILURE_RATE=0) và thất bại (=1) đều đúng trên Postman và Kafka UI; DLT rỗng; consumer lag 0.
- **Tiêu chí xong:** tạo đơn → vài giây sau đơn thành PAID/FAILED; thấy event trên Kafka UI. Tag `m3-saga`.

### M4. Circuit Breaker + JMeter (12–13/12)

- [x] Resilience4j instance `paymentService`, `identityService` (failureRateThreshold 50, minimumNumberOfCalls 5, slidingWindowSize 10, waitDurationInOpenState 10s)
- [x] Fallback trả dữ liệu mặc định khi mạch mở
- [x] Timeout Feign/TimeLimiter < 5s
- [x] Cờ giả lập chậm (sleep 5000 ms) và lỗi trong Payment
- [x] Actuator: `/actuator/health`, `/actuator/circuitbreakerevents`; log mỗi lần đổi trạng thái
- [x] `jmeter/circuit-breaker.jmx`: login lấy token → 100 users, ramp-up 10s, loop 20, gọi `GET /orders/{id}`
- [x] Chạy thử, chụp log CLOSED → OPEN → HALF_OPEN → CLOSED vào `docs/`
- [ ] (Tuỳ chọn) Prometheus + Grafana
- Ghi chú M4 (05/12): chạy JMeter 100 users, 2009 request, 0 lỗi, p95 26 ms, max 3041 ms (đúng timeout Feign 3 s khi mạch đóng). Log đủ chuỗi CLOSED → OPEN → HALF_OPEN → OPEN → HALF_OPEN → CLOSED (chuyển `HALF_OPEN -> OPEN` là lần thử đầu còn lỗi). Log lưu tại `docs/cb-run-2026-12-05.txt`, chi tiết tại [docs/circuit-breaker.md](docs/circuit-breaker.md) mục 6.
  - Lỗi phát hiện khi chạy: hàm fallback khai báo `private` làm Resilience4j ném `IllegalAccessException`, request 500. Sửa: fallback thành `public`; test `FallbackMethodVisibilityTest` giữ yêu cầu này.
- **Tiêu chí xong:** log thể hiện đủ 4 lần chuyển trạng thái. Tag `m4-cb`. Backend hoàn chỉnh.

### M5. Frontend + Gateway (14–18/12)

- [x] (06/12) Đổi lĩnh vực sang FitGear (gym/fitness/sport): migration `V3__fitness_catalogue.sql` (12 sản phẩm, `category`, `sizes`, `order_items.size`), `GET /products?category=`, `size` trong `POST /orders`; cập nhật test, Postman, docs.
- [x] (07/12) Bỏ Google Stitch (kết quả "mùi AI"), chuyển sang skill UI UX Pro Max: cài vào `.claude/skills/` bằng `npx ui-ux-pro-max-cli init --ai claude` (CLI 2.15.0); đổi Ant Design → Tailwind + shadcn/ui (skill hỗ trợ trực tiếp). Prompt từng bước: [docs/design/ui-ux-pro-max-prompts.md](docs/design/ui-ux-pro-max-prompts.md)
- [x] (07/12) Prompt 0: design system `docs/design/design-system/fitgear/MASTER.md` + `tokens.css` + `preview.html` (nền sáng, header gần đen, nhấn cam, font hỗ trợ tiếng Việt, đạt WCAG AA)
- [x] (07/12) Prompt 1: file ghi đè theo trang `pages/` (auth, shop, orders, order-detail, admin-orders)
- [x] (08/12) Module `api-gateway` (Spring Cloud Gateway reactive, :8080): route theo prefix tới 3 service (URL từ `IDENTITY_/ORDER_/PAYMENT_SERVICE_URL`), chặn `/auth/validate` (404), CORS cho `http://localhost:5173` (`CORS_ALLOWED_ORIGINS`); không kiểm tra JWT, service tự kiểm tra. Đã chạy thử login, `/products`, `/admin/orders` (JWT admin), preflight CORS qua :8080 và qua proxy Vite
- [x] (07/12) Prompt 2: khởi tạo `frontend/` (Vite + React + TS, Tailwind 4, shadcn/ui, React Router, TanStack Query, Axios), theme từ `tokens.css`, header + component dùng chung, dữ liệu giả, trang duyệt `/dev/design`
- [x] (07/12) Prompt 3: màn hình Đăng ký, Đăng nhập (validate form, lỗi server gắn vào đúng ô, biến thể sai mật khẩu / hết phiên); đã test thật với identity-service qua cấu hình preview `frontend-identity` (Vite proxy `/api` → :8081, vì chưa có Gateway)
- [x] (08/12) Prompt 4: màn hình Sản phẩm + giỏ: tab danh mục, chọn size (bắt buộc với sản phẩm có size), số lượng, phương thức thanh toán, giỏ rỗng, lỗi 503; biến thể 3–3e trong `/dev/design` (iframe `/dev/frame/shop`). Đã kiểm tra bằng dữ liệu giả ở 1440/1024/375px; chưa thử với order-service thật (chờ Gateway, Prompt 8)
- [x] (08/12) Prompt 5–6: màn hình Đơn của tôi + Chi tiết đơn (tự làm mới khi PENDING, nút hủy, đủ biến thể PAID/PENDING/FAILED/CANCELLED; Payment lỗi (fallback CB) hiện Alert trong thẻ thay vì màn hình trắng); biến thể 4–4d, 5–5h trong `/dev/design` (iframe `/dev/frame/orders`, `/dev/frame/order-detail`). Đã kiểm tra bằng dữ liệu giả ở 1280/375px; chưa thử với order-service thật (chờ Gateway, Prompt 8)
- [x] (08/12) Prompt 7: trang Admin xem mọi đơn (5 thẻ thống kê toàn hệ thống từ `totalElements`, lọc trạng thái + User ID đồng bộ URL, bảng bấm cả dòng), trang 403/404; biến thể 6–6a, 7–7a trong `/dev/design` (iframe `/dev/frame/admin-orders`, `/dev/frame/error`). Đã kiểm tra bằng dữ liệu giả ở 1280/375px; chưa thử với order-service thật (chờ Gateway, Prompt 8)
- [x] (08/12) Prompt 8: nối API thật qua Gateway: Axios gắn JWT, 401 → xoá token, về `/login?expired=1` (biến thể 1b), lỗi chuẩn hoá `{ status, code, message, errors }` (`src/lib/api.ts`); `AuthProvider` giải mã claims `sub/email/roles/exp` từ JWT, tự đăng xuất đúng lúc `exp` (`src/lib/session.ts`, `features/auth/AuthContext.tsx`); `RequireAuth`, `RequireRole` (`/`, `/orders` cho CUSTOMER; `/admin/orders` cho ADMIN; sai role → 403); hook TanStack Query ở `features/*/queries.ts`, trang chỉ bọc component trình bày. Đã chạy thật trên trình duyệt qua Vite → Gateway :8080: đăng ký → đăng nhập → thêm giày size 42 + tạ tay → đặt hàng → PENDING tự chuyển PAID → hủy → CANCELLED/Đã hoàn tiền; khách mở `/admin/orders` thấy 403, admin mở `/` thấy 403; admin đăng nhập vào `/admin/orders` và mở chi tiết đơn của khách; token sai chữ ký → `/login?expired=1`; Payment lỗi (`paymentfault` ERROR) → 5d, hết lỗi tự hồi phục. `/dev/design` vẫn chạy bằng dữ liệu giả. Chưa thử `PAYMENT_FAILURE_RATE=1` trên đơn mới (cần khởi động lại payment-service); đơn FAILED cũ hiển thị đúng
- [x] Prompt 9: rà soát UX theo checklist của skill (1440px và 375px), sửa lỗi nặng/vừa
- [ ] (Tuỳ chọn) Ảnh sản phẩm thật trong `frontend/public/img/products/` (tên theo `V3__fitness_catalogue.sql`), ảnh chụp màn hình vào `docs/design/screens/`
- Ghi chú đóng M5 (09/12): chạy lại toàn luồng thật trên **bản build** (`npm run preview`, :4173) qua Gateway sau Prompt 9: đăng ký → đăng nhập → giày size 42 + 2 tạ tay → đặt hàng → PAID → hủy → CANCELLED/REFUNDED; khởi động lại payment-service với `PAYMENT_FAILURE_RATE=1` → đơn mới FAILED ("Bank transfer rejected (simulated)"), không có nút hủy. Đã đối chiếu trạng thái trong `order_db`/`payment_db`.
  - Lỗi phát hiện khi chạy: đăng nhập ở :4173 báo "Yêu cầu không hợp lệ" vì proxy Vite chuyển header `Origin: http://localhost:4173` sang Gateway, CORS chỉ cho `:5173` → 403. Sửa: proxy bỏ header `Origin` (`frontend/vite.config.ts`). M6 (Nginx) cần xử lý tương tự.
- **Tiêu chí xong:** đăng ký → đăng nhập → tạo đơn → thấy PAID/FAILED → hủy, hoàn toàn trên giao diện; `npm run build` pass; mọi màn hình theo `MASTER.md`. Tag `m5-frontend`.

### M6–M7. Tích hợp, code freeze, tài liệu (19–21/12)

- [x] (09/12) Dockerfile cho từng service và frontend (build tĩnh + Nginx): `<module>/Dockerfile` multi-stage (JDK 21 alpine + `mvnw -pl <module> -am`, cache `~/.m2` dùng chung; chạy bằng JRE 21 alpine, user thường, HEALTHCHECK `/actuator/health`), build context là thư mục gốc. `frontend/Dockerfile` (Node 22 build → Nginx 1.29), `frontend/nginx.conf`: SPA fallback, cache `/assets`, gzip, `/api/*` → `api-gateway:8080` và **bỏ header `Origin`** (cùng lý do proxy Vite ở M5)
- [x] (09/12) `docker-compose.yml` chạy toàn bộ hệ thống: thêm 3 service, Gateway, frontend (:3000); chạy được không cần `.env` (giá trị mặc định cho demo, kể cả `JWT_SECRET`), trong Docker luôn dùng `postgres:5432`, `kafka:29092`; `depends_on` theo healthcheck (frontend chỉ lên khi Gateway healthy, Gateway khi 3 service healthy); `mem_limit` 512 MB/service (tổng ~2,1 GB trên Docker 3,7 GB). Chỉ hạ tầng: `docker compose up -d postgres kafka kafka-ui`
- [x] (09/12) Clone sạch, chạy thử từ đầu theo README: clone + thay đổi chưa commit, không `.env`, volume mới, `build --no-cache` 3 phút + khởi động 3 phút; đăng ký → đăng nhập → 12 sản phẩm → 3 đơn PAID → hủy → CANCELLED/REFUNDED, admin xem đơn, khách gọi `/admin/orders` 403. Trên stack chính: đi luồng trên giao diện ở :3000 (đăng ký, đăng nhập, đặt hàng → Đã thanh toán, tải lại `/orders/{id}` được, không lỗi console)
- [x] (09/12) Postman collection đủ luồng: đã thêm folder **Gateway (M5)** (qua :8080, `/auth/validate` 404, CORS preflight) và **Circuit breaker (M4)** (bật lỗi Payment → fallback → mạch `OPEN` → tắt lỗi); người dùng chạy Collection Runner trên stack Docker: xanh hết
- [x] (09/12) README: yêu cầu môi trường, lệnh chạy, port, URL frontend, tài khoản mẫu, cách chạy JMeter (với Docker), cấu hình `.env`, xử lý sự cố
- [x] (09/12) `docs/video-script.md`: kịch bản 4 phần (kèm checklist chuẩn bị và sau khi quay)
- Ghi chú M6 (09/12): đơn đầu tiên sau khi khởi động có thể mất ~10 s (JVM nguội: lần gọi Feign đầu timeout 3 s → fallback, Kafka producer khởi tạo lần đầu); từ đơn thứ hai < 0,5 s. Đã ghi vào README và bước "làm ấm" trong kịch bản video.
- **Tiêu chí xong:** ✅ máy sạch chạy được bằng 1 lệnh (`docker compose up -d --build`, đã thử 09/12). Tag `v1.0` (code freeze 20/12, làm sớm 09/12).

### M8–M9. Video và nộp (22–25/12)

- [ ] Phần 1: kiến trúc và luồng xử lý
- [ ] Phần 2: demo đăng ký, đăng nhập, tạo đơn, thanh toán trên frontend
- [ ] Phần 3: giải thích JWT, Clean Architecture, DDD, Saga/CQRS, async, Circuit Breaker
- [ ] Phần 4: JMeter và chuyển trạng thái Circuit Breaker
- [ ] Upload source code + video lên SharePoint, mở lại link kiểm tra

## 6. Rủi ro và phương án lùi

| Rủi ro | Dấu hiệu | Phương án lùi |
| --- | --- | --- |
| Kafka mất nhiều thời gian | Hết 9/12 chưa gửi nhận được event | RabbitMQ, hoặc tạm Saga bằng Feign + `@Async`/CompletableFuture |
| Frontend quá 5 ngày | Hết 16/12 chưa xong đăng nhập + tạo đơn | Chỉ giữ 4 màn hình cốt lõi, bỏ Admin và trau chuốt |
| Sa đà chỉnh thiết kế | Sửa design system quá 2 lượt, hoặc 14/12 chưa xong Prompt 2 | Chốt `MASTER.md` hiện tại, chỉ sửa lỗi tương phản/lỗi nặng; bỏ bớt biến thể ở `/dev/design` |
| Lỗi CORS | Trình duyệt báo CORS, Postman vẫn chạy | CORS ở Gateway; khi dev dùng proxy của Vite |
| JWT giữa service lỗi 401/403 | Feign bị từ chối | `RequestInterceptor` chuyển tiếp header; chung 1 secret qua env |
| Circuit Breaker không OPEN | Chỉ thấy timeout | Timeout < 5s; kiểm tra `minimumNumberOfCalls`, `slidingWindowSize`; thử 10 users trước |
| Máy yếu | RAM đầy | 1 container Postgres; `-Xmx256m`; frontend chạy `npm run dev` ngoài Docker khi dev |
| Trễ mốc | Trễ > 1 ngày | Cắt phần tuỳ chọn (Grafana, Admin, CQRS) trước, giữ phần bắt buộc |

Thứ tự ưu tiên khi thiếu thời gian: bắt buộc (3 service, JWT, Clean Architecture, Saga, async, Resilience4j, JMeter, frontend luồng chính, README, video) trước; điểm cộng (CQRS, Grafana, Admin, test coverage) sau.
