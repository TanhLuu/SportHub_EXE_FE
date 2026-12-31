import axiosAuth from "../../../shared/api/axiosAuth";
import { getVenueIdFromToken } from "../../../shared/utils/jwt";
import type { BilliardPaymentMethod, BilliardTable, SessionResponse } from "../types/table.types";

const BASE = "/tables";

const withVenueId = (params: Record<string, string> = {}) => {
  const venueId = getVenueIdFromToken();
  return venueId ? { ...params, venueId } : params;
};

export interface UpdateTablePayload {
  name?: string;
  type?: string;
  pricePerHour?: number;
  deviceIpAddress?: string;
  deviceName?: string;
}

export interface CreateTablePayload {
  name: string;
  type: string;
  pricePerHour: number;
  deviceIpAddress?: string;
  deviceName?: string;
}

export const tableService = {
  /** GET /api/tables – lấy danh sách tất cả bàn */
  getAll(): Promise<BilliardTable[]> {
    return axiosAuth.get<BilliardTable[]>(BASE, { params: withVenueId() }).then((r) => r.data);
  },

  /** POST /api/tables – tạo bàn mới (Admin only) */
  create(payload: CreateTablePayload): Promise<void> {
    return axiosAuth.post(BASE, payload, { params: withVenueId() }).then(() => undefined);
  },

  /** DELETE /api/tables/{id} – xoá bàn (Admin only) */
  delete(tableId: string): Promise<void> {
    return axiosAuth.delete(`${BASE}/${tableId}`, { params: withVenueId() }).then(() => undefined);
  },
  /** PATCH /api/tables/{id}/restore – khôi phục bàn đã ẩn (Admin only) */
  restore(tableId: string): Promise<void> {
    return axiosAuth.patch(`${BASE}/${tableId}/restore`, undefined, { params: withVenueId() }).then(() => undefined);
  },
  /** PUT /api/tables/{id} – cập nhật tên, loại, giá */
  update(tableId: string, payload: UpdateTablePayload): Promise<void> {
    return axiosAuth.put(`${BASE}/${tableId}`, payload, { params: withVenueId() }).then(() => undefined);
  },

  /** GET /api/tables/sessions – lịch sử tất cả session */
  getAllSessions(): Promise<SessionResponse[]> {
    return axiosAuth.get<SessionResponse[]>(`${BASE}/sessions`, { params: withVenueId() }).then((r) => r.data);
  },

  /** GET /api/tables/{id}/sessions – lịch sử session của một bàn */
  getSessionsByTable(tableId: string): Promise<SessionResponse[]> {
    return axiosAuth
      .get<SessionResponse[]>(`${BASE}/${tableId}/sessions`, { params: withVenueId() })
      .then((r) => r.data);
  },

  /** POST /api/tables/{id}/start – bắt đầu chơi, bật đèn ESP8266 */
  startSession(tableId: string): Promise<void> {
    return axiosAuth.post(`${BASE}/${tableId}/start`, undefined, { params: withVenueId() }).then(() => undefined);
  },

  /** POST /api/tables/{id}/stop – kết thúc chơi, tắt đèn, tính tiền */
  stopSession(tableId: string, note?: string, paymentMethod?: BilliardPaymentMethod): Promise<SessionResponse> {
    return axiosAuth
      .post<SessionResponse>(`${BASE}/${tableId}/stop`, { note: note || null, paymentMethod: paymentMethod || null }, { params: withVenueId() })
      .then((r) => r.data);
  },

  /** PATCH /api/tables/sessions/{sessionId}/payment – cập nhật HTTT / trạng thái thanh toán */
  updatePayment(sessionId: string, paymentMethod?: BilliardPaymentMethod, markAsPaid = false): Promise<void> {
    return axiosAuth
      .patch(`${BASE}/sessions/${sessionId}/payment`, {
        paymentMethod: paymentMethod || null,
        markAsPaid,
      })
      .then(() => undefined);
  },

  /** POST /api/tables/{id}/device/ping – kiểm tra thiết bị IoT còn online không */
  pingDevice(tableId: string): Promise<{ isOnline: boolean; ipAddress: string }> {
    return axiosAuth
      .post<{ isOnline: boolean; ipAddress: string }>(`${BASE}/${tableId}/device/ping`)
      .then((r) => r.data);
  },
};
