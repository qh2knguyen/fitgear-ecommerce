# Kịch bản video demo (4 phần)

Tổng thời lượng dự kiến **15–18 phút**. Mỗi phần quay riêng một đoạn rồi ghép, để quay lại phần hỏng không phải làm lại tất cả.
Ô "Nói" là ý chính, không cần đọc nguyên văn.

## 0. Chuẩn bị trước khi quay

- [ ] Docker Desktop đã mở. Chạy sạch từ đầu để dữ liệu gọn:

  ```powershell
  docker compose down -v
  docker compose up -d --build --wait
  ```

- [ ] `.env` đặt `PAYMENT_FAILURE_RATE=0` (phần 2 luôn thành công) và `FEIGN_LOG_LEVEL=INFO` (phần 4 log gọn), rồi chạy lại lệnh `up` ở trên.
- [ ] "Làm ấm" hệ thống: đăng ký 1 tài khoản nháp và đặt 1 đơn (đơn đầu tiên sau khi khởi động chậm vài giây).
- [ ] Mở sẵn các tab trình duyệt: http://localhost:3000, http://localhost:8090 (Kafka UI), http://localhost:8081/swagger-ui.html,
      http://localhost:8082/actuator/circuitbreakers.
- [ ] IDE mở sẵn các file nêu ở phần 3; phóng to chữ (≥ 16 px) cho dễ đọc khi quay.
- [ ] Terminal ở thư mục gốc repo, đã xoá `jmeter/results/`.
- [ ] Tắt thông báo hệ điều hành; độ phân giải 1920×1080.

## Phần 1. Kiến trúc và luồng xử lý (~3 phút)

| Màn hình | Nói |
| --- | --- |
| README, mục 1 | FitGear: shop đồ gym. Hệ thống gồm 3 microservice Identity, Order, Payment; API Gateway; frontend React; Kafka; PostgreSQL. |
| [architecture.md](architecture.md) §1, sơ đồ tổng thể | Trình duyệt chỉ nói chuyện với Nginx :3000; Nginx chuyển `/api` tới Gateway :8080; Gateway route theo prefix. Mỗi service một database (database-per-service). |
| Cùng sơ đồ, hai loại mũi tên | **Đồng bộ**: Order gọi Identity (xác thực người dùng) và Payment (thông tin thanh toán) qua OpenFeign, có Circuit Breaker. **Bất đồng bộ**: Order và Payment trao đổi qua Kafka (Saga). |
| [architecture.md](architecture.md) §4, sequence Saga | Đặt đơn → `PENDING` → `order.created` → Payment xử lý → `payment.succeeded`/`failed` → Order `PAID`/`FAILED`. Hủy đơn → `order.cancelled` → Payment hoàn tiền. |
| [architecture.md](architecture.md) §5, state machine | Quy tắc chuyển trạng thái nằm trong aggregate `Order`; event đến trễ hoặc lặp lại được bỏ qua (idempotent). |
| Terminal: `docker compose ps` | Toàn bộ hệ thống, 8 container, chạy bằng một lệnh `docker compose up -d --build`. |

## Phần 2. Demo trên frontend (~4 phút)

| Bước | Thao tác | Kết quả cần thấy |
| --- | --- | --- |
| 1 | http://localhost:3000 → bị chuyển tới `/login` | chưa đăng nhập thì không vào được trang Sản phẩm |
| 2 | **Đăng ký**: thử mật khẩu ngắn và nhập lại sai → lỗi dưới từng ô; rồi nhập đúng | toast "Tạo tài khoản thành công", về trang đăng nhập |
| 3 | **Đăng nhập** sai mật khẩu, rồi đúng | Alert lỗi; đăng nhập đúng vào trang Sản phẩm |
| 4 | Lọc danh mục Giày; thử "Thêm vào giỏ" khi chưa chọn size; chọn size 42, thêm; thêm 2 tạ tay | nút báo cần chọn size; giỏ cập nhật tổng tiền |
| 5 | Chọn phương thức thanh toán, **Đặt hàng** | sang trang chi tiết đơn, `PENDING` rồi tự chuyển **Đã thanh toán** (khoảng 1 s), khối Thanh toán có mã giao dịch |
| 6 | Chuyển sang Kafka UI → Topics `order.created`, `payment.succeeded` → Messages | thấy event của đơn vừa đặt (cùng `orderId`) |
| 7 | Quay lại, **Hủy đơn** → xác nhận | đơn **Đã hủy**, thanh toán **Đã hoàn tiền**; Kafka UI có `order.cancelled` |
| 8 | Trang **Đơn của tôi** | danh sách, lọc theo trạng thái, phân trang |
| 9 | Đổi `.env` `PAYMENT_FAILURE_RATE=1`, `docker compose up -d payment-service`; đặt đơn mới | đơn **Thất bại** kèm lý do, không có nút hủy |
| 10 | Đăng xuất, đăng nhập admin `admin@ecommerce.local` / `Admin@12345` → `/admin/orders` | thẻ thống kê, mọi đơn của mọi khách, lọc theo trạng thái / User ID, mở chi tiết |
| 11 | Admin mở `/` | trang **403**: phân quyền theo role |

Trả `.env` về `PAYMENT_FAILURE_RATE=0` sau bước 9 nếu còn quay lại phần 2.

## Phần 3. Giải thích kỹ thuật (~5 phút)

| Chủ đề | Mở | Nói |
| --- | --- | --- |
| **JWT** | `identity-service/.../infrastructure/security/JwtTokenIssuer.java` → `common-security/.../JwtService.java`; token lấy từ DevTools (Local Storage `fitgear.session`), giải mã trên jwt.io | Identity ký token HS256, claim `sub` (userId), `email`, `roles`, `exp`. Các service dùng chung `JWT_SECRET`, tự kiểm tra token, không phải gọi Identity mỗi request. |
| | `common-security/.../JwtAuthFilter.java`, `CommonSecurityAutoConfiguration.java` | Một module dùng chung (auto-config): filter đọc header `Authorization`, dựng `SecurityContext`; `@PreAuthorize` theo role. Thiếu token → 401, sai role → 403 (Swagger: gọi `GET /users` bằng token customer). |
| **Clean Architecture** | cây thư mục `order-service/src/main/java/.../order`: `domain`, `application`, `infrastructure`, `api` | Phụ thuộc chỉ hướng vào trong: `domain` không biết Spring, JPA, Kafka. Controller gọi use case, không gọi repository. |
| | `order-service/src/test/.../ArchitectureTest.java` | Quy tắc này được **kiểm tra tự động** bằng ArchUnit, build đỏ nếu vi phạm. |
| **DDD** | `order/domain/model/Order.java` (`markPaid`, `markFailed`, `cancel`) | `Order` là aggregate root chứa `OrderItem`; bất biến (trạng thái hợp lệ, tổng tiền) được giữ trong aggregate, không rải ở service. |
| **CQRS** | `order/application/command/*CommandHandler`, `order/application/query/*QueryHandler` | Ghi qua command handler (tạo, hủy, cập nhật kết quả thanh toán); đọc qua query handler trả DTO riêng (chi tiết đơn kèm payment, lịch sử phân trang). |
| **Saga + async** | `KafkaOrderEventPublisher`, `payment/.../OrderEventsListener`, `ProcessPaymentUseCase`, `PaymentEventsListener` | Saga choreography, không có điều phối trung tâm. Publish sau khi transaction commit; consumer idempotent theo `orderId`; lỗi thử lại 3 lần rồi vào `<topic>.DLT`. Bước bù trừ: hủy đơn → hoàn tiền. Lý do chọn Kafka: [async.md](async.md). |
| **Circuit Breaker** | `order/infrastructure/external/PaymentServiceAdapter.java`, `application.yml` mục `resilience4j` | `@CircuitBreaker(name = "paymentService", fallbackMethod = ...)`; ngưỡng 50% trên cửa sổ 10 lời gọi (tối thiểu 5), mở 10 s, timeout Feign 3 s. Fallback: chi tiết đơn vẫn trả về, `payment.available = false`. |

## Phần 4. JMeter và Circuit Breaker (~4 phút)

| Bước | Thao tác | Nói / cần thấy |
| --- | --- | --- |
| 1 | Mở `jmeter/circuit-breaker.jmx` trong JMeter GUI, lướt các thread group | setUp: login, tạo 1 đơn. Customers: **100 users, ramp-up 10 s, loop 20**, `GET /orders/{id}`. Chaos: sau 5 s bật Payment chậm 15 s. tearDown: tắt lỗi. |
| 2 | Terminal 1: `docker compose logs -f order-service \| Select-String "\[CB\]"` | để sẵn, chờ dòng chuyển trạng thái |
| 3 | Terminal 2: `jmeter -n -t jmeter/circuit-breaker.jmx -l jmeter/results/cb.jtl -e -o jmeter/results/report` | chạy khoảng 50 s |
| 4 | Trong lúc chạy, refresh http://localhost:8082/actuator/circuitbreakers | `paymentService` đổi `CLOSED` → `OPEN` → `HALF_OPEN` → `CLOSED` |
| 5 | Terminal 1 | các dòng `[CB] paymentService CLOSED -> OPEN`, `OPEN -> HALF_OPEN`, `HALF_OPEN -> CLOSED` (có thể thêm một lần `HALF_OPEN -> OPEN` nếu lần thử đầu Payment vẫn chậm: đúng hành vi) |
| 6 | Mở `jmeter/results/report/index.html` | 2000 request, **0 lỗi**: lúc mạch mở Order trả fallback ngay (vài ms) thay vì treo 3 s hay lỗi 500 |
| 7 | Tổng kết | Hệ thống chịu lỗi: Payment hỏng thì Order vẫn phục vụ, tự hồi phục khi Payment ổn định lại. |

Kết quả lần chạy tham khảo (05/12/2026): [circuit-breaker.md](circuit-breaker.md) §6.

## Sau khi quay

- [ ] Trả `.env` về giá trị thường (`PAYMENT_FAILURE_RATE=0.2`, `FEIGN_LOG_LEVEL=DEBUG`) nếu đã đổi.
- [ ] Xem lại video: chữ đọc được, không lộ mật khẩu thật hay token dài hạn.
- [ ] Upload source + video lên SharePoint, mở link bằng tài khoản khác để kiểm tra quyền xem.
