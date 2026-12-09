# syntax=docker/dockerfile:1
# Frontend: build tĩnh bằng Vite, phục vụ bằng Nginx (:80), Nginx chuyển `/api/*` tới api-gateway.
#   docker build -t ecommerce/frontend frontend
# Thường được build bởi `docker compose up --build` ở thư mục gốc.

FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,id=ecommerce-npm,target=/root/.npm npm ci --no-audit --no-fund
COPY . .
# Trình duyệt gọi `/api/...` cùng origin với trang (src/lib/api.ts), không cần VITE_API_BASE_URL.
RUN npm run build

FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --retries=5 \
  CMD wget -qO /dev/null http://127.0.0.1/ || exit 1
