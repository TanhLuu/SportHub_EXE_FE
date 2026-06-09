# BidaPlatform FE

Frontend cho hệ thống BidaPlatform (Customer + Admin/Staff) xây dựng bằng React + TypeScript + Vite, kèm chat real-time (SignalR).

**Tính năng chính**
- Customer: xem sản phẩm, giỏ hàng, checkout, lịch sử đơn hàng, thanh toán, chat hỗ trợ.
- Admin/Staff: dashboard, quản lý sản phẩm, danh mục, người dùng, đơn hàng, quản lý chat.
- Chat real-time: SignalR hub `/hubs/chat` (join/leave conversation, read receipts, close conversation).
- “Slash command” trong chat Customer: gõ `/` để lấy danh sách đơn hàng và gửi nhanh cho Admin/Staff.

**Tech stack**
- React 18, TypeScript, Vite 5
- TailwindCSS + Material Tailwind, Heroicons
- React Router
- Axios (có interceptor refresh token)
- SignalR (`@microsoft/signalr`)

**Yêu cầu**
- Node.js 18+ (khuyến nghị)
- Backend API chạy được (mặc định: `https://localhost:7019`)

**Cài đặt & chạy**
```bash
npm install
npm run dev
```

Các lệnh khác:
```bash
npm run build
npm run preview
npm run lint
```

**Cấu hình môi trường**
`.env`:
```bash
VITE_API_BASE_URL=https://localhost:7019
```

Ghi chú:
- SignalR dùng `VITE_API_BASE_URL` để kết nối hub: `VITE_API_BASE_URL/hubs/chat` (xem `src/features/chat/services/chatSignalRService.ts`).
- Axios hiện đang hardcode base URL là `https://localhost:7019/api` trong:
- `src/shared/api/axiosClient.ts`
- `src/shared/api/axiosAuth.ts`

Nếu backend đổi host/port, hãy cập nhật `.env` và (hiện tại) sửa 2 file axios trên cho khớp.

**Backend API (kỳ vọng)**
- REST base URL: `https://localhost:7019/api`
- Auth: `/auth/login`, `/auth/refresh-token`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/change-password`
- Orders: `/orders`, `/orders/:orderId`, `/orders/checkout`, `/orders/admin`, `/orders/admin/:orderId`
- Chat: `/chat/*` và SignalR hub `/hubs/chat`

**Routes**
Customer:
- `/` trang chủ
- `/products`, `/products/:productId`
- `/cart`
- `/orders`, `/orders/:orderId` (yêu cầu login)
- `/payments`, `/payment/success`, `/payment/cancel` (yêu cầu login)

Admin/Staff (role `Admin` hoặc `Staff`):
- `/dashboard`
- `/products-management`
- `/products/:productId/images`
- `/categories-management`
- `/users-management`
- `/orders-management`
- `/chat-management`

**Chat “Gửi đơn hàng nhanh”**
Customer:
- Mở chat (nút nổi góc phải) và gõ `/` trong input để hiện danh sách đơn hàng.
- Click vào đơn hàng để gửi nội dung đơn hàng cho Admin/Staff.
- Source: `src/features/chat/components/ChatWindow.tsx`

Admin/Staff:
- Message có chứa `Đơn hàng {orderId}` sẽ hiện nút “Mở đơn hàng” và/hoặc link vào `orderId` để đi tới `/orders/:orderId`.
- Source: `src/features/chat/components/ConversationDetailView.tsx`

**Cấu trúc thư mục**
- `src/app`: bootstrap app, routes (`AppRoutes`, `ProtectedRoute`, `RoleProtectedRoute`)
- `src/features/*`: theo feature (auth, product, order, payment, chat, ...)
- `src/shared`: component/hook/utils dùng chung, axios clients, context/theme
- `src/pages`: các page cấp cao (Home, Dashboard, ...)

**Ghi chú triển khai**
- Vite dev server đang proxy `/hubs/*` tới `https://localhost:7019` (phục vụ SignalR). Xem `vite.config.ts`.
- Token lưu trong `localStorage`: `accessToken`, `refreshToken` (xem `src/shared/api/axiosAuth.ts`).

**Troubleshooting nhanh**
- Không kết nối được chat: kiểm tra `.env` (`VITE_API_BASE_URL`), backend đã bật hub `/hubs/chat`, và CORS cho origin của FE.
- 401 liên tục: kiểm tra `refreshToken` có được lưu trong `localStorage` và endpoint `/auth/refresh-token` hoạt động.
