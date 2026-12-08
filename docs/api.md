# API (chốt ở M0)

Frontend chỉ gọi qua Gateway `http://localhost:8080`. Gateway route theo prefix path, không đổi path:

| Prefix | Service |
| --- | --- |
| `/auth/**`, `/users/**` | identity-service :8081 |
| `/products/**`, `/orders/**`, `/admin/orders/**` | order-service :8082 |
| `/payments/**` | payment-service :8083 |

`/auth/validate` là API nội bộ: Gateway chặn route này (trả `404`), chỉ Order gọi trực tiếp identity :8081 qua Feign.

Gateway (module `api-gateway`) chỉ định tuyến, không kiểm tra JWT: header `Authorization` được chuyển nguyên, mỗi service tự xác thực.
Địa chỉ service lấy từ `IDENTITY_SERVICE_URL`, `ORDER_SERVICE_URL`, `PAYMENT_SERVICE_URL` (mặc định `http://localhost:808{1,2,3}`).
CORS: cho phép origin trong `CORS_ALLOWED_ORIGINS` (mặc định `http://localhost:5173`), method `GET POST PUT PATCH DELETE OPTIONS`,
header `Authorization`, `Content-Type`; preflight `OPTIONS` do Gateway trả lời. Khi dev, frontend gọi `/api/...` qua proxy của Vite
(bỏ tiền tố `/api`, chuyển tới `:8080`) nên không cần CORS.

## Quy ước chung

- JSON, UTF-8, thời gian dạng ISO-8601 UTC (`2026-12-04T09:15:30Z`).
- ID dạng UUID. Tiền dạng số thập phân (`BigDecimal`), đơn vị VND.
- Mọi API trừ `register`/`login` cần header `Authorization: Bearer <jwt>`.
- Danh sách có phân trang: `?page=0&size=10` (mặc định `page=0`, `size=10`, sắp xếp `createdAt` giảm dần).

### JWT

| Claim | Ví dụ | Ý nghĩa |
| --- | --- | --- |
| `sub` | `"3f1c…"` | userId (UUID) |
| `email` | `"alice@example.com"` | |
| `roles` | `["ROLE_CUSTOMER"]` | `ROLE_CUSTOMER`, `ROLE_ADMIN` |
| `iss` | `"identity-service"` | |
| `iat`, `exp` | epoch giây | hết hạn sau `JWT_EXPIRATION_MS` (mặc định 1 giờ) |

Ký HS256 với `JWT_SECRET` (Base64, đọc từ biến môi trường, chung cho mọi service).

### Response lỗi thống nhất

```json
{ "code": "ORDER_NOT_FOUND", "message": "Order 3f1c... not found", "timestamp": "2026-12-04T09:15:30Z" }
```

Lỗi validate có thêm danh sách field:

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Request is invalid",
  "timestamp": "2026-12-04T09:15:30Z",
  "errors": [ { "field": "email", "message": "must be a well-formed email address" } ]
}
```

| HTTP | `code` | Khi nào |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | body/param sai |
| 401 | `UNAUTHORIZED` | thiếu token, token sai/hết hạn, sai mật khẩu (`INVALID_CREDENTIALS`) |
| 403 | `FORBIDDEN` | đúng token nhưng sai role, hoặc xem đơn của người khác |
| 404 | `USER_NOT_FOUND`, `PRODUCT_NOT_FOUND`, `ORDER_NOT_FOUND`, `PAYMENT_NOT_FOUND` | |
| 409 | `EMAIL_ALREADY_EXISTS`, `INVALID_ORDER_STATE` | |
| 503 | `IDENTITY_UNAVAILABLE`, `PAYMENT_UNAVAILABLE` | Circuit Breaker mở / service phụ thuộc lỗi |
| 500 | `INTERNAL_ERROR` | lỗi không lường trước |

## Bảng endpoint

| Service | Method + Path | Role | Thành công |
| --- | --- | --- | --- |
| Identity | `POST /auth/register` | public | 201 |
| Identity | `POST /auth/login` | public | 200 |
| Identity | `GET /auth/validate` | service nội bộ (JWT bất kỳ hợp lệ) | 200 |
| Identity | `GET /users/me` | CUSTOMER, ADMIN | 200 |
| Identity | `GET /users?page=0&size=10` | ADMIN (thêm ở M1 để minh hoạ 403) | 200 |
| Order | `GET /products?category=` | CUSTOMER, ADMIN | 200 |
| Order | `POST /orders` | CUSTOMER | 201 |
| Order | `GET /orders` | CUSTOMER (đơn của mình) | 200 |
| Order | `GET /orders/{id}` | CUSTOMER (chủ đơn), ADMIN | 200 |
| Order | `POST /orders/{id}/cancel` | CUSTOMER (chủ đơn), ADMIN | 200 |
| Order | `GET /admin/orders` | ADMIN | 200 |
| Payment | `GET /payments/order/{orderId}` | chủ đơn (Order gọi qua Feign, chuyển tiếp JWT), ADMIN | 200 |

## Chi tiết

### Identity

#### `POST /auth/register`

```json
// request
{ "email": "alice@example.com", "password": "Secret123", "fullName": "Alice Nguyen" }
```

Validate: email đúng định dạng, password 8–64 ký tự, fullName 1–100 ký tự. Tài khoản mới luôn có `ROLE_CUSTOMER`.

```json
// 201
{ "id": "3f1c…", "email": "alice@example.com", "fullName": "Alice Nguyen", "roles": ["ROLE_CUSTOMER"], "createdAt": "…" }
```

Lỗi: 400, 409 `EMAIL_ALREADY_EXISTS`.

#### `POST /auth/login`

```json
// request
{ "email": "alice@example.com", "password": "Secret123" }
```

```json
// 200
{
  "accessToken": "eyJhbGciOi…",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "user": { "id": "3f1c…", "email": "alice@example.com", "fullName": "Alice Nguyen", "roles": ["ROLE_CUSTOMER"] }
}
```

Lỗi: 400, 401 `INVALID_CREDENTIALS` (không phân biệt sai email hay sai mật khẩu).

#### `GET /auth/validate`

Header `Authorization: Bearer <jwt>`. Kiểm tra chữ ký, hạn, và user còn tồn tại trong DB.

```json
// 200
{ "valid": true, "userId": "3f1c…", "email": "alice@example.com", "roles": ["ROLE_CUSTOMER"] }
```

Lỗi: 401 `UNAUTHORIZED`.

#### `GET /users/me`

```json
// 200
{ "id": "3f1c…", "email": "alice@example.com", "fullName": "Alice Nguyen", "roles": ["ROLE_CUSTOMER"], "createdAt": "…" }
```

#### `GET /users?page=0&size=10`

Chỉ `ROLE_ADMIN`; CUSTOMER gọi → 403 `FORBIDDEN`. Trả trang `UserResponse` mới nhất trước, cùng dạng phân trang với `GET /orders`.

Tài khoản ADMIN được identity-service tạo khi khởi động (nếu chưa có): `ADMIN_EMAIL` / `ADMIN_PASSWORD`,
mặc định `admin@ecommerce.local` / `Admin@12345`.

### Order

#### `GET /products?category=FOOTWEAR`

Danh mục sản phẩm của shop FitGear (gym, fitness, sport), seed bằng Flyway (`V2`, `V3__fitness_catalogue.sql`), sắp theo tên.
`category` không bắt buộc; giá trị lạ → 400 `VALIDATION_ERROR`.

| `category` | Nhóm | Ví dụ |
| --- | --- | --- |
| `APPAREL` | Quần áo | áo thun tập, quần short chạy bộ, áo bra thể thao |
| `FOOTWEAR` | Giày | giày chạy bộ, giày tập gym |
| `EQUIPMENT` | Dụng cụ tập | tạ tay, thảm yoga, dây kháng lực, dây nhảy |
| `ACCESSORIES` | Phụ kiện | găng tay, bình nước, đai lưng |

`sizes`: các size khách phải chọn một khi đặt hàng; mảng rỗng = một cỡ, không chọn size.

```json
// 200
[
  { "id": "…0005", "name": "Giày chạy bộ đệm êm", "description": "Đế EVA êm chân, mũ giày dệt thoáng khí", "price": 1490000,
    "imageUrl": "/img/products/running-shoes.png", "category": "FOOTWEAR", "sizes": ["39", "40", "41", "42", "43", "44"] },
  { "id": "…0001", "name": "Tạ tay bọc cao su 5 kg", "description": "Cặp 2 quả, tay cầm nhám chống trơn", "price": 450000,
    "imageUrl": "/img/products/dumbbell-5kg.png", "category": "EQUIPMENT", "sizes": [] }
]
```

ID cố định `00000000-0000-4000-8000-0000000000NN` (NN = 01–12). Postman và JMeter dùng `…0001` (tạ tay) và `…0002` (bình nước), đều không có size.

#### `POST /orders`

```json
// request
{
  "items": [
    { "productId": "…0005", "size": "42", "quantity": 1 },
    { "productId": "…0001", "quantity": 2 }
  ],
  "paymentMethod": "CREDIT_CARD"
}
```

- `items`: 1–20 phần tử, `quantity` 1–99, không trùng cặp (`productId`, `size`): cùng một áo size M và size L là 2 dòng hợp lệ.
- `size`: bắt buộc với sản phẩm có `sizes`, phải là một giá trị trong đó (không phân biệt hoa thường); bỏ trống với sản phẩm một cỡ.
  Sai → 400 `VALIDATION_ERROR` (message ví dụ `Product … needs a size, one of [39, 40, …]`).
- `paymentMethod`: `CREDIT_CARD` | `E_WALLET` | `BANK_TRANSFER`.
- Giá lấy từ bảng product phía server, không tin giá client gửi.
- Xử lý: Feign gọi Identity xác thực user → lưu đơn `PENDING` → publish `order.created`.

```json
// 201, header Location: /orders/{id}
{
  "id": "7d9e…",
  "userId": "3f1c…",
  "status": "PENDING",
  "paymentMethod": "CREDIT_CARD",
  "totalAmount": 2390000,
  "items": [
    { "productId": "…0005", "productName": "Giày chạy bộ đệm êm", "size": "42", "unitPrice": 1490000, "quantity": 1, "subtotal": 1490000 },
    { "productId": "…0001", "productName": "Tạ tay bọc cao su 5 kg", "size": null, "unitPrice": 450000, "quantity": 2, "subtotal": 900000 }
  ],
  "failureReason": null,
  "cancelReason": null,
  "createdAt": "…",
  "updatedAt": "…"
}
```

Lỗi: 400 (body sai, trùng `productId` + `size`, thiếu/sai size), 401 `UNAUTHORIZED` (Identity không xác nhận được user của token),
403 (không phải CUSTOMER), 404 `PRODUCT_NOT_FOUND`, 503 `IDENTITY_UNAVAILABLE`.

#### `GET /orders?page=0&size=10&status=PAID`

`status` không bắt buộc. Chỉ trả đơn của user trong JWT. `itemCount` = tổng số lượng các dòng.

```json
// 200
{
  "content": [
    { "id": "7d9e…", "userId": "3f1c…", "status": "PAID", "totalAmount": 2580000, "itemCount": 2, "paymentMethod": "CREDIT_CARD", "createdAt": "…" }
  ],
  "page": 0, "size": 10, "totalElements": 1, "totalPages": 1
}
```

#### `GET /orders/{id}`

Giống response của `POST /orders`, thêm khối `payment` lấy từ Payment qua Feign (Circuit Breaker `paymentService`).
Đây là endpoint JMeter bắn tải.

```json
// 200
{
  "id": "7d9e…",
  "status": "PAID",
  "...": "các field như POST /orders",
  "payment": {
    "available": true,
    "paymentId": "c4d5…",
    "status": "SUCCESS",
    "amount": 2580000,
    "method": "CREDIT_CARD",
    "processedAt": "…"
  }
}
```

Trong khối `payment`, field nào null thì bị lược bỏ (ví dụ `failureReason` chỉ có khi `FAILED`).

Khi Payment chậm/lỗi hoặc mạch OPEN, vẫn trả 200 với fallback:

```json
"payment": { "available": false, "message": "Payment service is temporarily unavailable" }
```

Khi đơn còn `PENDING` (Payment trả 404, chưa xử lý xong): `"payment": { "available": true }` (không có `status`).
404 này không tính là lỗi của Circuit Breaker.

Lỗi: 403 (không phải chủ đơn và không phải ADMIN), 404 `ORDER_NOT_FOUND`.

#### `POST /orders/{id}/cancel`

Body không bắt buộc: `{ "reason": "Đổi ý" }`. Cho phép khi đơn `PENDING` hoặc `PAID`; publish `order.cancelled`.
Trả về chi tiết đơn với `status: "CANCELLED"`.

Lỗi: 403, 404, 409 `INVALID_ORDER_STATE` (đơn đã `FAILED` hoặc `CANCELLED`).

#### `GET /admin/orders?page=0&size=10&status=&userId=`

Như `GET /orders` nhưng thấy mọi đơn, lọc thêm theo `userId`. Chỉ `ROLE_ADMIN`.

### Payment

#### `GET /payments/order/{orderId}`

```json
// 200
{
  "paymentId": "c4d5…",
  "orderId": "7d9e…",
  "amount": 2580000,
  "method": "CREDIT_CARD",
  "status": "SUCCESS",
  "failureReason": null,
  "createdAt": "…",
  "updatedAt": "…"
}
```

Order gọi endpoint này qua Feign, chuyển tiếp JWT của khách. Vì vậy CUSTOMER chỉ xem được payment của đơn mình
(payment lưu `userId` từ `OrderCreatedEvent`), ADMIN xem được mọi payment.

`status`: `SUCCESS` | `FAILED` | `REFUNDED` | `CANCELLED`. Lỗi: 403 (payment của người khác),
404 `PAYMENT_NOT_FOUND` (chưa xử lý; từ M2 đến trước M3 luôn là 404 vì chưa có Kafka gọi `ProcessPayment`).

Cấu hình giả lập (đổi qua biến môi trường, không sửa code):

| Property | Env | Mặc định | Ý nghĩa |
| --- | --- | --- | --- |
| `payment.simulate-delay-ms` | `PAYMENT_SIMULATE_DELAY_MS` | `0` | sleep khi xử lý thanh toán (consumer Kafka) |
| `payment.failure-rate` | `PAYMENT_FAILURE_RATE` | `0.2` | tỉ lệ thanh toán FAILED (0.0–1.0) |
| `payment.query-fault.mode` | `PAYMENT_QUERY_FAULT` | `NONE` | (M4) lỗi giả lập trên `GET /payments/order/{id}`: `NONE`, `ERROR` (trả 500), `SLOW` (sleep rồi trả bình thường) |
| `payment.query-fault.delay-ms` | `PAYMENT_QUERY_FAULT_DELAY_MS` | `5000` | (M4) thời gian sleep của `SLOW` |

Lỗi giả lập của `GET` đổi được **khi đang chạy**, không cần khởi động lại (dùng trong JMeter):

| Method + Path | Role | Body | Ý nghĩa |
| --- | --- | --- | --- |
| `GET /actuator/paymentfault` | JWT bất kỳ | | lỗi đang áp dụng `{ "mode", "delayMs", "activeUntil" }` |
| `POST /actuator/paymentfault` | ADMIN (khác: 403) | `{ "mode": "SLOW", "durationSeconds": 15, "delayMs": 5000 }` | đặt lỗi; `durationSeconds`, `delayMs` không bắt buộc. Hết `durationSeconds` thì tự về `NONE` |

Chi tiết demo Circuit Breaker: [circuit-breaker.md](circuit-breaker.md).

### Gọi giữa các service (Order)

| Biến môi trường | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `IDENTITY_SERVICE_URL` | `http://localhost:8081` | Feign → Identity, Circuit Breaker `identityService` |
| `PAYMENT_SERVICE_URL` | `http://localhost:8083` | Feign → Payment, Circuit Breaker `paymentService` |
| `FEIGN_CONNECT_TIMEOUT_MS` / `FEIGN_READ_TIMEOUT_MS` | `2000` / `3000` | dưới 5 s để Payment chậm bị tính là lỗi |
