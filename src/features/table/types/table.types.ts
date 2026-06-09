export type TableType = "Standard" | "VIP" | "Premium";
export type TableStatus = "Available" | "Playing" | "Maintenance";
export type SessionStatus = "Active" | "Completed";
export type BilliardPaymentMethod = "Cash" | "BankTransfer";
export type BilliardPaymentStatus = "Pending" | "Paid" | "Failed" | "Cancelled";

export interface IoTDeviceInfo {
  id: string;
  ipAddress: string;
  deviceName: string | null;
  isOnline: boolean;
}

export interface BilliardTable {
  id: string;
  name: string;
  type: TableType;
  pricePerHour: number;
  status: TableStatus;
  isActive: boolean;
  device: IoTDeviceInfo | null;
}

export interface SessionResponse {
  id: string;
  tableId: string;
  tableName: string;
  startedByUserName: string;
  startTime: string;
  endTime: string | null;
  durationMinutes: number | null;
  totalPrice: number | null;
  status: SessionStatus;
  note: string | null;
  paymentMethod: BilliardPaymentMethod | null;
  paymentStatus: BilliardPaymentStatus | null;
}
