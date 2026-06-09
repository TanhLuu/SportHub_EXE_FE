import { useState, useEffect, useRef, useCallback } from "react";
import { Play, Square, Clock, CircleDot, RefreshCw, Pencil, Search, X, Check, Wifi, RotateCcw, History, CreditCard, Banknote, QrCode } from "lucide-react";
import { DashboardLayout } from "../../../shared/components";
import { tableService } from "../services/tableService";
import { tableSignalRService } from "../services/tableSignalRService";
import type { CreateTablePayload } from "../services/tableService";
import { decodeToken } from "../../../shared/utils/jwt";
import type { BilliardPaymentMethod, BilliardTable, SessionResponse, TableType } from "../types/table.types";

interface TableLocalSession {
  startTime: Date;
  elapsed: number; // seconds đếm client-side
}

interface TableState extends BilliardTable {
  localSession: TableLocalSession | null;
  isLoading: boolean;
}

interface EditForm {
  name: string;
  type: TableType;
  pricePerHour: string;
  deviceIpAddress: string;
  deviceName: string;
}

interface StopNoteModal {
  tableId: string;
  tableName: string;
  estimatedAmount: number;
}

const EMPTY_CREATE: CreateTablePayload = { name: "", type: "Standard", pricePerHour: 0, deviceIpAddress: "", deviceName: "" };

const TABLE_TYPES: TableType[] = ["Standard", "VIP", "Premium"];

function naturalSort(a: TableState, b: TableState): number {
  return a.name.localeCompare(b.name, "vi", { numeric: true, sensitivity: "base" });
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0)
    return `${h}h ${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`;
  return `${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(amount);
}

function calcAmount(seconds: number, pricePerHour: number): string {
  return formatCurrency((seconds / 3600) * pricePerHour);
}

const typeColorMap: Record<string, { bg: string; text: string; border: string }> = {
  Standard: { bg: "#f1f5f9", text: "#475569", border: "#cbd5e1" },
  VIP: { bg: "#fef9c3", text: "#a16207", border: "#fde68a" },
  Premium: { bg: "#fdf4ff", text: "#7e22ce", border: "#e9d5ff" },
};

export default function TablesManagementPage() {
  const [tables, setTables] = useState<TableState[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [editTarget, setEditTarget] = useState<TableState | null>(null);
  const [editForm, setEditForm] = useState<EditForm>({ name: "", type: "Standard", pricePerHour: "", deviceIpAddress: "", deviceName: "" });
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [pingingIds, setPingingIds] = useState<Set<string>>(new Set());
  const [stopModal, setStopModal] = useState<StopNoteModal | null>(null);
  const [stopNote, setStopNote] = useState("");
  const [stopPaymentMethod, setStopPaymentMethod] = useState<BilliardPaymentMethod>("Cash");

  // ── Thanh toán chuyển khoản (sau khi kết thúc phiên) ──
  const [paymentModal, setPaymentModal] = useState<SessionResponse | null>(null);
  const [paymentConfirming, setPaymentConfirming] = useState(false);

  // ── Lịch sử phiên chơi ──
  const [historyModal, setHistoryModal] = useState<{ tableId: string; tableName: string } | null>(null);
  const [historyData, setHistoryData] = useState<SessionResponse[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const token = localStorage.getItem("accessToken");
  const role = token ? decodeToken(token).role : null;
  const canManageTables = role === "Manager";

  // ── Thêm bàn ──
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState<CreateTablePayload>(EMPTY_CREATE);
  const [createSaving, setCreateSaving] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // ── Xoá bàn ──
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Tải danh sách bàn từ API, đồng thời lấy session đang active cho bàn đang chơi
  const loadTables = useCallback(async () => {
    try {
      setError(null);
      const data = await tableService.getAll();

      // Với bàn đang chơi, load session để tính elapsed time đúng
      const states = await Promise.all(
        data.map(async (t): Promise<TableState> => {
          if (t.status === "Playing") {
            try {
              const sessions = await tableService.getSessionsByTable(t.id);
              const active = sessions.find((s) => s.status === "Active");
              if (active) {
                const startTime = new Date(active.startTime);
                const elapsed = Math.floor((Date.now() - startTime.getTime()) / 1000);
                return { ...t, localSession: { startTime, elapsed }, isLoading: false };
              }
            } catch {
              // nếu lỗi, vẫn hiển thị bàn nhưng không có elapsed
            }
          }
          return { ...t, localSession: null, isLoading: false };
        })
      );

      setTables(states);
    } catch {
      setError("Không thể tải danh sách bàn. Vui lòng thử lại.");
    } finally {
      setPageLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTables();
  }, [loadTables]);

  // Real-time: kết nối SignalR để nhận cập nhật trạng thái bàn ngay lập tức
  useEffect(() => {
    tableSignalRService.start().then(() => {
      tableSignalRService.onTableStatusChanged(() => {
        loadTables();
      });
    });
    return () => {
      tableSignalRService.offTableStatusChanged();
    };
  }, [loadTables]);

  // Đếm giây client-side mỗi giây cho bàn đang chơi
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setTables((prev) =>
        prev.map((t) =>
          t.status === "Playing" && t.localSession
            ? { ...t, localSession: { ...t.localSession, elapsed: t.localSession.elapsed + 1 } }
            : t
        )
      );
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const startTable = async (id: string) => {
    setTables((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isLoading: true } : t))
    );
    try {
      await tableService.startSession(id);
      const now = new Date();
      setTables((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                status: "Playing",
                localSession: { startTime: now, elapsed: 0 },
                isLoading: false,
              }
            : t
        )
      );
    } catch {
      setTables((prev) =>
        prev.map((t) => (t.id === id ? { ...t, isLoading: false } : t))
      );
      alert("Không thể bắt đầu phiên chơi. Vui lòng thử lại.");
    }
  };

  const stopTable = async (id: string, note?: string, paymentMethod?: BilliardPaymentMethod) => {
    setTables((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isLoading: true } : t))
    );
    try {
      const result = await tableService.stopSession(id, note, paymentMethod);
      setTables((prev) =>
        prev.map((t) =>
          t.id === id
            ? { ...t, status: "Available", localSession: null, isLoading: false }
            : t
        )
      );
      // Show payment QR modal for bank transfer
      if (paymentMethod === "BankTransfer") {
        setPaymentModal(result);
      }
    } catch {
      setTables((prev) =>
        prev.map((t) => (t.id === id ? { ...t, isLoading: false } : t))
      );
      alert("Không thể kết thúc phiên chơi. Vui lòng thử lại.");
    }
  };

  const pingTable = async (id: string) => {
    setPingingIds((s) => new Set(s).add(id));
    try {
      const result = await tableService.pingDevice(id);
      setTables((prev) =>
        prev.map((t) =>
          t.id === id && t.device
            ? { ...t, device: { ...t.device, isOnline: result.isOnline } }
            : t
        )
      );
    } catch {
      setTables((prev) =>
        prev.map((t) =>
          t.id === id && t.device
            ? { ...t, device: { ...t.device, isOnline: false } }
            : t
        )
      );
    }
    finally {
      setPingingIds((s) => { const n = new Set(s); n.delete(id); return n; });
    }
  };

  const openEdit = (table: TableState) => {
    setEditTarget(table);
    setEditForm({
      name: table.name,
      type: table.type,
      pricePerHour: String(table.pricePerHour),
      deviceIpAddress: table.device?.ipAddress ?? "",
      deviceName: table.device?.deviceName ?? "",
    });
    setEditError(null);
  };

  const closeEdit = () => {
    if (editSaving) return;
    setEditTarget(null);
    setEditError(null);
  };

  const saveEdit = async () => {
    if (!editTarget) return;
    const price = Number(editForm.pricePerHour);
    if (!editForm.name.trim()) { setEditError("Tên bàn không được để trống."); return; }
    if (isNaN(price) || price <= 0) { setEditError("Giá/giờ phải là số lớn hơn 0."); return; }
    setEditSaving(true);
    setEditError(null);
    try {
      const ip = editForm.deviceIpAddress.trim();
      const dn = editForm.deviceName.trim();
      await tableService.update(editTarget.id, {
        name: editForm.name.trim(),
        type: editForm.type,
        pricePerHour: price,
        deviceIpAddress: ip || undefined,
        deviceName: dn || undefined,
      });
      setTables((prev) =>
        prev.map((t) => {
          if (t.id !== editTarget.id) return t;
          const updatedDevice = ip
            ? { id: t.device?.id ?? "", ipAddress: ip, deviceName: dn || null, isOnline: true }
            : t.device;
          return { ...t, name: editForm.name.trim(), type: editForm.type, pricePerHour: price, device: updatedDevice };
        })
      );
      setEditTarget(null);
    } catch {
      setEditError("Lưu thất bại. Vui lòng thử lại.");
    } finally {
      setEditSaving(false);
    }
  };

  const handleCreate = async () => {
    if (!createForm.name.trim()) { setCreateError("Tên bàn không được trống."); return; }
    if (!createForm.pricePerHour || createForm.pricePerHour <= 0) { setCreateError("Giá phải lớn hơn 0."); return; }
    setCreateSaving(true);
    setCreateError(null);
    try {
      await tableService.create({
        ...createForm,
        name: createForm.name.trim(),
        deviceIpAddress: createForm.deviceIpAddress?.trim() || undefined,
        deviceName: createForm.deviceName?.trim() || undefined,
      });
      setShowCreate(false);
      setCreateForm(EMPTY_CREATE);
      await loadTables();
    } catch {
      setCreateError("Tạo bàn thất bại. Vui lòng thử lại.");
    } finally {
      setCreateSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await tableService.delete(deleteTarget.id);
      setDeleteTarget(null);
      await loadTables();
    } catch {
      alert("Xoá bàn thất bại. Bàn có thể đang có phiên chơi.");
      setDeleteTarget(null);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleRestore = async (id: string) => {
    try {
      await tableService.restore(id);
      await loadTables();
    } catch {
      alert("Khôi phục thất bại. Vui lòng thử lại.");
    }
  };

  const loadHistory = useCallback(async (tableId: string) => {
    setHistoryLoading(true);
    try {
      const data = await tableService.getSessionsByTable(tableId);
      setHistoryData([...data].sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()));
    } catch {
      setHistoryData([]);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const openHistory = (tableId: string, tableName: string) => {
    setHistoryModal({ tableId, tableName });
    setHistoryData([]);
    loadHistory(tableId);
  };

  const handleConfirmPayment = async (sessionId: string, method?: BilliardPaymentMethod) => {
    setPaymentConfirming(true);
    try {
      await tableService.updatePayment(sessionId, method, true);
      setPaymentModal(null);
      // Refresh history if open for same table
      if (historyModal) loadHistory(historyModal.tableId);
    } catch {
      alert("Không thể xác nhận thanh toán. Vui lòng thử lại.");
    } finally {
      setPaymentConfirming(false);
    }
  };

  const handleChangePayment = async (sessionId: string, method: BilliardPaymentMethod, markAsPaid: boolean) => {
    try {
      await tableService.updatePayment(sessionId, method, markAsPaid);
      if (historyModal) loadHistory(historyModal.tableId);
    } catch {
      alert("Đổi hình thức thanh toán thất bại. Vui lòng thử lại.");
    }
  };

  const playing = tables.filter((t) => t.status === "Playing").length;
  const available = tables.filter((t) => t.status === "Available" && t.isActive).length;

  const activeTables = [...tables.filter((t) => t.isActive)].sort(naturalSort);
  const inactiveTables = [...tables.filter((t) => !t.isActive)].sort(naturalSort);
  const filtered = activeTables.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="p-6">
        {/* Page header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 style={{ fontSize: "1.375rem", fontWeight: 700, color: "#1e293b" }}>
              Quản lý bàn/sân
            </h1>
            <p style={{ fontSize: "0.8125rem", color: "#94a3b8", marginTop: 2 }}>
              Trạng thái bàn trực tiếp và quản lý phiên chơi
            </p>
          </div>
          <div className="flex items-center gap-3">
            {canManageTables && (
            <button
              onClick={() => { setShowCreate(true); setCreateForm(EMPTY_CREATE); setCreateError(null); }}
              style={{
                display: "flex", alignItems: "center", gap: 5, padding: "7px 14px",
                borderRadius: 8, background: "#6366f1", border: "none",
                cursor: "pointer", fontSize: "0.8125rem", fontWeight: 700, color: "#fff",
              }}
            >
              <span style={{ fontSize: "1.1rem", lineHeight: 1 }}>+</span>
              Thêm bàn
            </button>
            )}
            <button
              onClick={() => { setPageLoading(true); loadTables(); }}
              title="Làm mới"
              style={{
                display: "flex", alignItems: "center", gap: 4, padding: "6px 10px",
                borderRadius: 8, background: "#f8fafc", border: "1px solid #e2e8f0",
                cursor: "pointer", fontSize: "0.8125rem", color: "#64748b",
              }}
            >
              <RefreshCw size={13} />
              Làm mới
            </button>
            <div
              className="flex items-center gap-2 px-3 py-1.5"
              style={{ borderRadius: 8, background: "#dcfce7", border: "1px solid #bbf7d0" }}
            >
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#16a34a", display: "inline-block" }} />
              <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#15803d" }}>
                {playing} Đang chơi
              </span>
            </div>
            <div
              className="flex items-center gap-2 px-3 py-1.5"
              style={{ borderRadius: 8, background: "#f8fafc", border: "1px solid #e2e8f0" }}
            >
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#cbd5e1", display: "inline-block" }} />
              <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#64748b" }}>
                {available} Trống
              </span>
            </div>
          </div>
        </div>

        {/* Search bar */}
        {!pageLoading && !error && tables.length > 0 && (
          <div style={{ position: "relative", maxWidth: 320, marginBottom: 20 }}>
            <Search
              size={15}
              style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", pointerEvents: "none" }}
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên bàn hoặc loại..."
              style={{
                width: "100%", padding: "8px 10px 8px 32px", borderRadius: 8,
                border: "1px solid #e2e8f0", fontSize: "0.8125rem", color: "#334155",
                background: "#fff", outline: "none", boxSizing: "border-box",
              }}
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#94a3b8", padding: 2 }}
              >
                <X size={13} />
              </button>
            )}
          </div>
        )}

        {/* Loading / Error states */}
        {pageLoading && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#94a3b8" }}>
            Đang tải danh sách bàn...
          </div>
        )}
        {error && !pageLoading && (
          <div style={{ textAlign: "center", padding: "40px 0", color: "#dc2626" }}>
            {error}
          </div>
        )}

        {/* Table grid */}
        {!pageLoading && !error && tables.length === 0 && (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <p style={{ fontSize: "1rem", color: "#94a3b8", marginBottom: 8 }}>Chưa có bàn nào trong hệ thống.</p>
            <p style={{ fontSize: "0.8125rem", color: "#cbd5e1" }}>Nhấn <strong>Thêm bàn</strong> để tạo bàn đầu tiên.</p>
          </div>
        )}
        {!pageLoading && !error && tables.length > 0 && filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#94a3b8" }}>
            Không tìm thấy bàn phù hợp với "<strong>{search}</strong>".
          </div>
        )}
        {!pageLoading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((table) => {
              const isPlaying = table.status === "Playing";
              const typeColor = typeColorMap[table.type];

              return (
                <div
                  key={table.id}
                  style={{
                    background: "#fff",
                    border: isPlaying ? "1.5px solid #86efac" : "1px solid #e2e8f0",
                    borderRadius: 12,
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    boxShadow: isPlaying
                      ? "0 2px 12px 0 rgba(22,163,74,0.08)"
                      : "0 1px 4px 0 rgba(15,23,42,0.04)",
                    transition: "box-shadow 0.2s",
                  }}
                >
                  {/* Card header */}
                  <div
                    style={{
                      padding: "12px 16px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      background: isPlaying ? "#f0fdf4" : "#f8fafc",
                      borderBottom: isPlaying ? "1px solid #dcfce7" : "1px solid #f1f5f9",
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <CircleDot size={16} color={isPlaying ? "#16a34a" : "#94a3b8"} />
                      <span style={{ fontWeight: 700, fontSize: "0.9375rem", color: "#1e293b" }}>
                        {table.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        style={{
                          fontSize: "0.6875rem",
                          fontWeight: 700,
                          padding: "3px 8px",
                          borderRadius: 20,
                          letterSpacing: "0.03em",
                          background: isPlaying ? "#dcfce7" : "#f1f5f9",
                          color: isPlaying ? "#15803d" : "#64748b",
                        }}
                      >
                        {isPlaying ? "● ĐANG CHƠI" : "○ TRỐNG"}
                      </span>
                      {!isPlaying && canManageTables && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEdit(table)}
                            title="Chỉnh sửa"
                            style={{
                              display: "flex", alignItems: "center", justifyContent: "center",
                              width: 26, height: 26, borderRadius: 6,
                              border: "1px solid #e2e8f0", background: "#fff",
                              cursor: "pointer", color: "#64748b", flexShrink: 0,
                            }}
                          >
                            <Pencil size={12} />
                          </button>
                          <button
                            onClick={() => setDeleteTarget({ id: table.id, name: table.name })}
                            title="Xoá bàn"
                            style={{
                              display: "flex", alignItems: "center", justifyContent: "center",
                              width: 26, height: 26, borderRadius: 6,
                              border: "1px solid #fecaca", background: "#fff",
                              cursor: "pointer", color: "#dc2626", flexShrink: 0,
                            }}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card body */}
                  <div style={{ padding: "14px 16px", flex: 1 }}>
                    {/* Type badge */}
                    <div className="flex justify-between items-center mb-2">
                      <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Loại bàn</span>
                      <span
                        style={{
                          fontSize: "0.6875rem",
                          fontWeight: 700,
                          padding: "2px 8px",
                          borderRadius: 20,
                          background: typeColor.bg,
                          color: typeColor.text,
                          border: `1px solid ${typeColor.border}`,
                        }}
                      >
                        {table.type}
                      </span>
                    </div>

                    <div className="flex justify-between items-center mb-2">
                      <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Giá/giờ</span>
                      <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#334155" }}>
                        {formatCurrency(table.pricePerHour)}
                      </span>
                    </div>

                    {isPlaying && table.localSession ? (
                      <>
                        <div className="flex justify-between items-center mb-2">
                          <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Bắt đầu</span>
                          <span style={{ fontSize: "0.8125rem", color: "#334155" }}>
                            {formatTime(table.localSession.startTime)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center mb-3">
                          <span
                            className="flex items-center gap-1"
                            style={{ fontSize: "0.75rem", color: "#94a3b8" }}
                          >
                            <Clock size={11} /> Thời gian
                          </span>
                          <span
                            style={{
                              fontSize: "0.8125rem",
                              fontWeight: 700,
                              color: "#1e293b",
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            {formatDuration(table.localSession.elapsed)}
                          </span>
                        </div>
                        {/* Bill highlight */}
                        <div
                          style={{
                            borderRadius: 8,
                            background: "#eff6ff",
                            border: "1px solid #bfdbfe",
                            padding: "10px 14px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginBottom: 4,
                          }}
                        >
                          <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "#2563eb" }}>
                            Tạm tính
                          </span>
                          <span style={{ fontSize: "1rem", fontWeight: 700, color: "#2563eb" }}>
                            {calcAmount(table.localSession.elapsed, table.pricePerHour)}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div
                        style={{
                          borderRadius: 8,
                          background: "#f8fafc",
                          padding: "18px 14px",
                          textAlign: "center",
                          marginTop: 6,
                          marginBottom: 4,
                        }}
                      >
                        <p style={{ fontSize: "0.8125rem", color: "#94a3b8" }}>Chưa có phiên chơi</p>
                      </div>
                    )}

                    {/* IoT device indicator + ping button */}
                    <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 6 }}>
                      {table.device ? (
                        <>
                          <span style={{
                            width: 7, height: 7, borderRadius: "50%", display: "inline-block", flexShrink: 0,
                            background: table.device.isOnline ? "#22c55e" : "#f97316",
                          }} />
                          <span style={{ fontSize: "0.6875rem", color: "#64748b", fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>
                            {table.device.ipAddress}
                            {!table.device.isOnline && <span style={{ color: "#f97316", marginLeft: 4 }}>(offline)</span>}
                          </span>
                          <button
                            onClick={() => pingTable(table.id)}
                            disabled={pingingIds.has(table.id)}
                            title="Kiểm tra kết nối"
                            style={{
                              display: "flex", alignItems: "center", justifyContent: "center",
                              width: 22, height: 22, borderRadius: 5, flexShrink: 0,
                              border: "1px solid #e2e8f0", background: "#f8fafc",
                              cursor: pingingIds.has(table.id) ? "wait" : "pointer",
                              color: pingingIds.has(table.id) ? "#cbd5e1" : "#64748b",
                              padding: 0,
                            }}
                          >
                            <Wifi size={11} />
                          </button>
                        </>
                      ) : (
                        <>
                          <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#e2e8f0", display: "inline-block", flexShrink: 0 }} />
                          <span style={{ fontSize: "0.6875rem", color: "#cbd5e1" }}>Chưa gán IoT</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Buttons */}
                  <div style={{ padding: "0 16px 16px", display: "flex", gap: 8 }}>
                    <button
                      onClick={() => openHistory(table.id, table.name)}
                      title="Lịch sử phiên chơi"
                      style={{
                        display: "flex", alignItems: "center", justifyContent: "center",
                        width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                        border: "1px solid #e2e8f0", background: "#f8fafc",
                        cursor: "pointer", color: "#64748b",
                      }}
                    >
                      <History size={14} />
                    </button>
                    <button
                      onClick={() => startTable(table.id)}
                      disabled={isPlaying || table.isLoading}
                      style={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                        padding: "8px",
                        borderRadius: 8,
                        fontSize: "0.8125rem",
                        fontWeight: 700,
                        cursor: isPlaying || table.isLoading ? "not-allowed" : "pointer",
                        border: "none",
                        background: isPlaying || table.isLoading ? "#f1f5f9" : "#16a34a",
                        color: isPlaying || table.isLoading ? "#94a3b8" : "#fff",
                        transition: "opacity 0.15s",
                      }}
                    >
                      <Play size={13} />
                      BẮT ĐẦU
                    </button>
                    <button
                      onClick={() => {
                        setStopNote("");
                        setStopPaymentMethod("Cash");
                        setStopModal({
                          tableId: table.id,
                          tableName: table.name,
                          estimatedAmount: table.localSession
                            ? Math.ceil((table.localSession.elapsed / 3600) * table.pricePerHour)
                            : 0,
                        });
                      }}
                      disabled={!isPlaying || table.isLoading}
                      style={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                        padding: "8px",
                        borderRadius: 8,
                        fontSize: "0.8125rem",
                        fontWeight: 700,
                        cursor: !isPlaying || table.isLoading ? "not-allowed" : "pointer",
                        border: "none",
                        background: !isPlaying || table.isLoading ? "#f1f5f9" : "#dc2626",
                        color: !isPlaying || table.isLoading ? "#94a3b8" : "#fff",
                        transition: "opacity 0.15s",
                      }}
                    >
                      <Square size={13} />
                      KẾT THÚC
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ════ Inactive tables (Admin only) ════ */}
        {!pageLoading && !error && canManageTables && inactiveTables.length > 0 && (
          <div style={{ marginTop: 32 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <div style={{ flex: 1, height: 1, background: "#e2e8f0" }} />
              <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#94a3b8", whiteSpace: "nowrap" }}>
                Bàn đã ẩn ({inactiveTables.length})
              </span>
              <div style={{ flex: 1, height: 1, background: "#e2e8f0" }} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {inactiveTables.map((table) => (
                <div
                  key={table.id}
                  style={{
                    background: "#f8fafc", border: "1.5px dashed #cbd5e1",
                    borderRadius: 12, overflow: "hidden",
                    display: "flex", flexDirection: "column", opacity: 0.75,
                  }}
                >
                  <div style={{ padding: "12px 14px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: "0.9375rem", color: "#94a3b8" }}>{table.name}</p>
                      <p style={{ fontSize: "0.75rem", color: "#cbd5e1" }}>{table.type} · {new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(table.pricePerHour)}/h</p>
                    </div>
                    <button
                      onClick={() => handleRestore(table.id)}
                      title="Khôi phục bàn"
                      style={{
                        display: "flex", alignItems: "center", gap: 5,
                        padding: "6px 12px", borderRadius: 8,
                        border: "1px solid #bbf7d0", background: "#f0fdf4",
                        cursor: "pointer", fontSize: "0.75rem", fontWeight: 700, color: "#15803d",
                      }}
                    >
                      <RotateCcw size={12} />
                      Khôi phục
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ════════ Stop + Payment Modal ════════ */}
      {stopModal && (
        <div
          onClick={() => setStopModal(null)}
          style={{
            position: "fixed", inset: 0,
            background: "rgba(15,23,42,0.45)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff", borderRadius: 14, padding: 28,
              width: "100%", maxWidth: 420,
              boxShadow: "0 20px 60px rgba(15,23,42,0.18)",
            }}
          >
            <div className="flex items-center justify-between" style={{ marginBottom: 16 }}>
              <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#1e293b" }}>
                Kết thúc phiên – {stopModal.tableName}
              </h2>
              <button
                onClick={() => setStopModal(null)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", padding: 2 }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Estimated amount */}
            {stopModal.estimatedAmount > 0 && (
              <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 10, padding: "10px 16px", marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "0.8125rem", color: "#2563eb", fontWeight: 600 }}>Tạm tính</span>
                <span style={{ fontSize: "1.125rem", fontWeight: 800, color: "#2563eb" }}>{formatCurrency(stopModal.estimatedAmount)}</span>
              </div>
            )}

            <label style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#64748b", display: "block", marginBottom: 6 }}>
              Ghi chú (tùy chọn)
            </label>
            <textarea
              value={stopNote}
              onChange={(e) => setStopNote(e.target.value)}
              placeholder="Nhập ghi chú: giảm giá, lý do kết thúc sớm, khách VIP..."
              rows={2}
              style={{
                width: "100%", borderRadius: 8, border: "1px solid #e2e8f0",
                padding: "8px 12px", fontSize: "0.875rem", resize: "vertical",
                fontFamily: "inherit", outline: "none", boxSizing: "border-box", marginBottom: 16,
              }}
            />

            {/* Payment method */}
            <p style={{ fontSize: "0.8125rem", fontWeight: 700, color: "#374151", marginBottom: 10 }}>
              Hình thức thanh toán
            </p>
            <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
              {(["Cash", "BankTransfer"] as BilliardPaymentMethod[]).map((m) => {
                const sel = stopPaymentMethod === m;
                return (
                  <button
                    key={m}
                    onClick={() => setStopPaymentMethod(m)}
                    style={{
                      flex: 1, padding: "12px 8px", borderRadius: 10, cursor: "pointer",
                      border: sel ? "2px solid #2563eb" : "1.5px solid #e2e8f0",
                      background: sel ? "#eff6ff" : "#f8fafc",
                      display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                      transition: "all 0.15s",
                    }}
                  >
                    {m === "Cash"
                      ? <Banknote size={20} color={sel ? "#2563eb" : "#94a3b8"} />
                      : <QrCode size={20} color={sel ? "#2563eb" : "#94a3b8"} />}
                    <span style={{ fontSize: "0.8125rem", fontWeight: 700, color: sel ? "#2563eb" : "#94a3b8" }}>
                      {m === "Cash" ? "Tiền mặt" : "Chuyển khoản QR"}
                    </span>
                    {m === "Cash"
                      ? <span style={{ fontSize: "0.6875rem", color: "#94a3b8" }}>Thanh toán ngay</span>
                      : <span style={{ fontSize: "0.6875rem", color: "#94a3b8" }}>Xác nhận sau</span>}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStopModal(null)}
                style={{
                  flex: 1, padding: "9px 0", borderRadius: 8,
                  border: "1px solid #e2e8f0", background: "#f8fafc",
                  cursor: "pointer", fontSize: "0.875rem", fontWeight: 600, color: "#64748b",
                }}
              >
                Hủy
              </button>
              <button
                onClick={() => {
                  const { tableId } = stopModal;
                  setStopModal(null);
                  stopTable(tableId, stopNote.trim() || undefined, stopPaymentMethod);
                }}
                style={{
                  flex: 1, padding: "9px 0", borderRadius: 8, border: "none",
                  background: "#dc2626", cursor: "pointer",
                  fontSize: "0.875rem", fontWeight: 700, color: "#fff",
                }}
              >
                Xác nhận kết thúc
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════ Create Modal ════════ */}
      {showCreate && (
        <div
          onClick={() => !createSaving && setShowCreate(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: "#fff", borderRadius: 14, padding: 28, width: "100%", maxWidth: 440, boxShadow: "0 20px 60px rgba(15,23,42,0.18)" }}
          >
            <div className="flex items-center justify-between" style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#1e293b" }}>Thêm bàn mới</h2>
              <button onClick={() => setShowCreate(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", padding: 2 }}>
                <X size={18} />
              </button>
            </div>

            {(["Tên bàn *", "Loại bàn *", "Giá/giờ (VND) *", "IP thiết bị IoT", "Tên thiết bị"] as const).map((label, i) => {
              const keys: (keyof typeof createForm)[] = ["name", "type", "pricePerHour", "deviceIpAddress", "deviceName"];
              const key = keys[i];
              return (
                <div key={key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#64748b", display: "block", marginBottom: 5 }}>{label}</label>
                  {key === "type" ? (
                    <select
                      value={createForm.type}
                      onChange={(e) => setCreateForm((f) => ({ ...f, type: e.target.value }))}
                      style={{ width: "100%", borderRadius: 8, border: "1px solid #e2e8f0", padding: "8px 10px", fontSize: "0.875rem", background: "#fff" }}
                    >
                      {TABLE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  ) : (
                    <input
                      type={key === "pricePerHour" ? "number" : "text"}
                      value={(createForm[key] as string | number) ?? ""}
                      onChange={(e) => setCreateForm((f) => ({
                        ...f,
                        [key]: key === "pricePerHour" ? (e.target.value === "" ? 0 : Number(e.target.value)) : e.target.value,
                      }))}
                      placeholder={key === "deviceIpAddress" ? "192.168.1.100 (tuỳ chọn)" : key === "deviceName" ? "Đèn bàn 1 (tuỳ chọn)" : ""}
                      style={{ width: "100%", borderRadius: 8, border: "1px solid #e2e8f0", padding: "8px 10px", fontSize: "0.875rem", boxSizing: "border-box" }}
                    />
                  )}
                </div>
              );
            })}

            {createError && <p style={{ color: "#dc2626", fontSize: "0.8125rem", marginBottom: 10 }}>{createError}</p>}

            <div className="flex gap-3" style={{ marginTop: 6 }}>
              <button onClick={() => setShowCreate(false)} disabled={createSaving}
                style={{ flex: 1, padding: "9px 0", borderRadius: 8, border: "1px solid #e2e8f0", background: "#f8fafc", cursor: "pointer", fontSize: "0.875rem", fontWeight: 600, color: "#64748b" }}>
                Huỷ
              </button>
              <button onClick={handleCreate} disabled={createSaving}
                style={{ flex: 1, padding: "9px 0", borderRadius: 8, border: "none", background: "#6366f1", cursor: createSaving ? "not-allowed" : "pointer", fontSize: "0.875rem", fontWeight: 700, color: "#fff" }}>
                {createSaving ? "Đang lưu..." : "Tạo bàn"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════ Delete Confirm Modal ════════ */}
      {deleteTarget && (
        <div
          onClick={() => !deleteLoading && setDeleteTarget(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: "#fff", borderRadius: 14, padding: 28, width: "100%", maxWidth: 380, boxShadow: "0 20px 60px rgba(15,23,42,0.18)" }}
          >
            <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#1e293b", marginBottom: 10 }}>Xoá bàn</h2>
            <p style={{ fontSize: "0.875rem", color: "#64748b", marginBottom: 6 }}>
              Bạn có chắc muốn xoá <strong>"{deleteTarget.name}"</strong>?
            </p>
            <p style={{ fontSize: "0.8125rem", color: "#94a3b8", marginBottom: 20 }}>
              Hành động này không thể hoàn tác. Bàn sẽ bị xoá mềm khỏi hệ thống.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteTarget(null)} disabled={deleteLoading}
                style={{ flex: 1, padding: "9px 0", borderRadius: 8, border: "1px solid #e2e8f0", background: "#f8fafc", cursor: "pointer", fontSize: "0.875rem", fontWeight: 600, color: "#64748b" }}>
                Huỷ
              </button>
              <button onClick={handleDelete} disabled={deleteLoading}
                style={{ flex: 1, padding: "9px 0", borderRadius: 8, border: "none", background: "#dc2626", cursor: deleteLoading ? "not-allowed" : "pointer", fontSize: "0.875rem", fontWeight: 700, color: "#fff" }}>
                {deleteLoading ? "Đang xoá..." : "Xoá bàn"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════ Edit Modal ════════ */}
      {editTarget && (
        <div
          onClick={closeEdit}
          style={{
            position: "fixed", inset: 0,
            background: "rgba(15,23,42,0.45)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff", borderRadius: 14, padding: 28,
              width: "100%", maxWidth: 400,
              boxShadow: "0 20px 60px rgba(15,23,42,0.18)",
            }}
          >
            <div className="flex items-center justify-between" style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#1e293b" }}>
                Chỉnh sửa – {editTarget.name}
              </h2>
              <button
                onClick={closeEdit}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", padding: 2 }}
              >
                <X size={18} />
              </button>
            </div>

            <label style={{ display: "block", marginBottom: 14 }}>
              <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#374151", display: "block", marginBottom: 5 }}>Tên bàn</span>
              <input
                value={editForm.name}
                onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: "0.875rem", color: "#1e293b", outline: "none", boxSizing: "border-box" }}
              />
            </label>

            <label style={{ display: "block", marginBottom: 14 }}>
              <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#374151", display: "block", marginBottom: 5 }}>Loại bàn</span>
              <div style={{ display: "flex", gap: 8 }}>
                {TABLE_TYPES.map((t) => {
                  const c = typeColorMap[t];
                  const sel = editForm.type === t;
                  return (
                    <button
                      key={t}
                      onClick={() => setEditForm((f) => ({ ...f, type: t }))}
                      style={{
                        flex: 1, padding: "7px 0", borderRadius: 8,
                        fontSize: "0.8125rem", fontWeight: 600, cursor: "pointer",
                        border: sel ? `2px solid ${c.text}` : "1.5px solid #e2e8f0",
                        background: sel ? c.bg : "#f8fafc",
                        color: sel ? c.text : "#94a3b8",
                      }}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </label>

            <label style={{ display: "block", marginBottom: 14 }}>
              <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#374151", display: "block", marginBottom: 5 }}>Giá / giờ (₫)</span>
              <input
                type="number" min={1000} step={1000}
                value={editForm.pricePerHour}
                onChange={(e) => setEditForm((f) => ({ ...f, pricePerHour: e.target.value }))}
                style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: "0.875rem", color: "#1e293b", outline: "none", boxSizing: "border-box" }}
              />
            </label>

            {/* ── IoT Device ── */}
            <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: 14, marginBottom: 14 }}>
              <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "#94a3b8", letterSpacing: "0.05em", marginBottom: 10, textTransform: "uppercase" }}>
                Thiết bị IoT (ESP8266) — tuỳ chọn
              </p>
              <label style={{ display: "block", marginBottom: 10 }}>
                <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#374151", display: "block", marginBottom: 5 }}>Địa chỉ IP</span>
                <input
                  value={editForm.deviceIpAddress}
                  onChange={(e) => setEditForm((f) => ({ ...f, deviceIpAddress: e.target.value }))}
                  placeholder="vd: 192.168.1.101"
                  style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: "0.875rem", color: "#1e293b", outline: "none", boxSizing: "border-box", fontFamily: "monospace" }}
                />
              </label>
              <label style={{ display: "block" }}>
                <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#374151", display: "block", marginBottom: 5 }}>Tên thiết bị</span>
                <input
                  value={editForm.deviceName}
                  onChange={(e) => setEditForm((f) => ({ ...f, deviceName: e.target.value }))}
                  placeholder="vd: ESP-Ban1"
                  style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: "0.875rem", color: "#1e293b", outline: "none", boxSizing: "border-box" }}
                />
              </label>
            </div>

            {editError && (
              <p style={{ fontSize: "0.8125rem", color: "#dc2626", marginBottom: 14 }}>{editError}</p>
            )}

            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={closeEdit} disabled={editSaving}
                style={{ flex: 1, padding: "9px", borderRadius: 8, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#64748b", fontSize: "0.875rem", fontWeight: 600, cursor: editSaving ? "not-allowed" : "pointer" }}
              >
                Huỷ
              </button>
              <button
                onClick={saveEdit} disabled={editSaving}
                style={{ flex: 1, padding: "9px", borderRadius: 8, border: "none", background: editSaving ? "#e2e8f0" : "#2563eb", color: editSaving ? "#94a3b8" : "#fff", fontSize: "0.875rem", fontWeight: 700, cursor: editSaving ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
              >
                <Check size={14} />
                {editSaving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════ Bank Transfer Payment Confirmation Modal ════════ */}
      {paymentModal && (
        <div
          style={{
            position: "fixed", inset: 0, background: "rgba(15,23,42,0.55)",
            display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100,
          }}
        >
          <div
            style={{
              background: "#fff", borderRadius: 16, padding: 28,
              width: "100%", maxWidth: 400,
              boxShadow: "0 24px 64px rgba(15,23,42,0.2)",
            }}
          >
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                <QrCode size={26} color="#2563eb" />
              </div>
              <h2 style={{ fontSize: "1.0625rem", fontWeight: 800, color: "#1e293b", marginBottom: 4 }}>
                Thanh toán chuyển khoản
              </h2>
              <p style={{ fontSize: "0.8125rem", color: "#64748b" }}>{paymentModal.tableName}</p>
            </div>

            {/* Amount highlight */}
            <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 12, padding: "16px", textAlign: "center", marginBottom: 18 }}>
              <p style={{ fontSize: "0.75rem", color: "#2563eb", fontWeight: 600, marginBottom: 4 }}>Tổng tiền thanh toán</p>
              <p style={{ fontSize: "1.75rem", fontWeight: 900, color: "#1d4ed8" }}>
                {paymentModal.totalPrice != null ? formatCurrency(paymentModal.totalPrice) : "—"}
              </p>
              {paymentModal.durationMinutes != null && (
                <p style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: 4 }}>{paymentModal.durationMinutes} phút chơi</p>
              )}
            </div>

            {/* Bank info placeholder */}
            <div style={{ background: "#f8fafc", borderRadius: 10, padding: "12px 14px", marginBottom: 20, fontSize: "0.8125rem", color: "#475569" }}>
              <p style={{ fontWeight: 700, color: "#334155", marginBottom: 6 }}>Thông tin chuyển khoản</p>
              <p>Nội dung: <span style={{ fontFamily: "monospace", fontWeight: 700, color: "#1e293b" }}>BIDA-{paymentModal.id.slice(0, 8).toUpperCase()}</span></p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button
                onClick={() => handleConfirmPayment(paymentModal.id)}
                disabled={paymentConfirming}
                style={{
                  padding: "11px 0", borderRadius: 10, border: "none",
                  background: paymentConfirming ? "#e2e8f0" : "#16a34a",
                  color: paymentConfirming ? "#94a3b8" : "#fff",
                  fontSize: "0.9375rem", fontWeight: 700, cursor: paymentConfirming ? "not-allowed" : "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                }}
              >
                <Check size={16} />
                {paymentConfirming ? "Đang xác nhận..." : "Xác nhận đã chuyển khoản"}
              </button>
              <button
                onClick={() => handleConfirmPayment(paymentModal.id, "Cash")}
                disabled={paymentConfirming}
                style={{
                  padding: "9px 0", borderRadius: 10, border: "1.5px solid #e2e8f0",
                  background: "#fff", color: "#475569",
                  fontSize: "0.8125rem", fontWeight: 600, cursor: paymentConfirming ? "not-allowed" : "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                }}
              >
                <Banknote size={14} />
                Đổi sang tiền mặt
              </button>
              <button
                onClick={() => setPaymentModal(null)}
                disabled={paymentConfirming}
                style={{
                  padding: "8px 0", borderRadius: 10, background: "none", border: "none",
                  fontSize: "0.8125rem", color: "#94a3b8", cursor: "pointer", fontWeight: 500,
                }}
              >
                Đóng (chưa thanh toán)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════ History Modal ════════ */}
      {historyModal && (
        <div
          onClick={() => setHistoryModal(null)}
          style={{
            position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)",
            display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff", borderRadius: 16, padding: 0,
              width: "100%", maxWidth: 640, maxHeight: "85vh",
              boxShadow: "0 24px 64px rgba(15,23,42,0.18)",
              display: "flex", flexDirection: "column", overflow: "hidden",
            }}
          >
            {/* Header */}
            <div style={{ padding: "20px 24px 16px", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
              <div>
                <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "#1e293b" }}>
                  Lịch sử phiên chơi
                </h2>
                <p style={{ fontSize: "0.8125rem", color: "#94a3b8", marginTop: 2 }}>{historyModal.tableName}</p>
              </div>
              <button onClick={() => setHistoryModal(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8" }}>
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div style={{ overflowY: "auto", flex: 1, padding: "16px 24px" }}>
              {historyLoading && <p style={{ textAlign: "center", padding: 40, color: "#94a3b8" }}>Đang tải...</p>}
              {!historyLoading && historyData.length === 0 && (
                <p style={{ textAlign: "center", padding: 40, color: "#94a3b8" }}>Chưa có phiên chơi nào.</p>
              )}
              {!historyLoading && historyData.map((s) => {
                const isPending = s.paymentStatus === "Pending";
                const isPaid = s.paymentStatus === "Paid";
                const isActive = s.status === "Active";
                return (
                  <div
                    key={s.id}
                    style={{
                      background: isPending ? "#fffbeb" : "#f8fafc",
                      border: isPending ? "1px solid #fde68a" : "1px solid #e2e8f0",
                      borderRadius: 10, padding: "14px 16px", marginBottom: 10,
                    }}
                  >
                    {/* Row 1: date + status badges */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                      <span style={{ fontSize: "0.8125rem", fontWeight: 700, color: "#1e293b" }}>
                        {new Date(s.startTime).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" })}
                        {" "}
                        <span style={{ fontWeight: 400, color: "#64748b" }}>
                          {new Date(s.startTime).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                          {s.endTime && ` – ${new Date(s.endTime).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}`}
                        </span>
                      </span>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
                        {isActive && (
                          <span style={{ fontSize: "0.6875rem", fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: "#dcfce7", color: "#15803d" }}>● ĐANG CHƠI</span>
                        )}
                        {s.paymentMethod && (
                          <span style={{ fontSize: "0.6875rem", fontWeight: 600, padding: "2px 8px", borderRadius: 20, background: s.paymentMethod === "Cash" ? "#f0fdf4" : "#eff6ff", color: s.paymentMethod === "Cash" ? "#15803d" : "#2563eb", border: `1px solid ${s.paymentMethod === "Cash" ? "#bbf7d0" : "#bfdbfe"}` }}>
                            {s.paymentMethod === "Cash" ? "💵 Tiền mặt" : "📱 Chuyển khoản"}
                          </span>
                        )}
                        {s.paymentStatus && (
                          <span style={{ fontSize: "0.6875rem", fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: isPaid ? "#dcfce7" : isPending ? "#fef9c3" : "#f1f5f9", color: isPaid ? "#15803d" : isPending ? "#a16207" : "#64748b", border: `1px solid ${isPaid ? "#bbf7d0" : isPending ? "#fde68a" : "#e2e8f0"}` }}>
                            {isPaid ? "✓ Đã thanh toán" : isPending ? "⏳ Chờ thanh toán" : s.paymentStatus}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Row 2: stats */}
                    <div style={{ display: "flex", gap: 20, marginBottom: s.note || isPending ? 10 : 0 }}>
                      {s.durationMinutes != null && (
                        <span style={{ fontSize: "0.8125rem", color: "#475569" }}>
                          <span style={{ fontWeight: 600 }}>{s.durationMinutes}</span> phút
                        </span>
                      )}
                      {s.totalPrice != null && (
                        <span style={{ fontSize: "0.8125rem", fontWeight: 700, color: "#1e293b" }}>
                          {formatCurrency(s.totalPrice)}
                        </span>
                      )}
                      {s.startedByUserName && (
                        <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>{s.startedByUserName}</span>
                      )}
                    </div>

                    {s.note && (
                      <p style={{ fontSize: "0.75rem", color: "#64748b", fontStyle: "italic", marginBottom: isPending ? 10 : 0 }}>
                        "{s.note}"
                      </p>
                    )}

                    {/* Pending payment actions */}
                    {isPending && (
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 6 }}>
                        <button
                          onClick={() => handleChangePayment(s.id, s.paymentMethod === "BankTransfer" ? "BankTransfer" : "Cash", true)}
                          style={{
                            padding: "5px 12px", borderRadius: 7, border: "none",
                            background: "#16a34a", color: "#fff",
                            fontSize: "0.75rem", fontWeight: 700, cursor: "pointer",
                            display: "flex", alignItems: "center", gap: 5,
                          }}
                        >
                          <Check size={11} />
                          Đánh dấu đã thanh toán
                        </button>
                        {s.paymentMethod === "BankTransfer" && (
                          <button
                            onClick={() => handleChangePayment(s.id, "Cash", true)}
                            style={{
                              padding: "5px 12px", borderRadius: 7,
                              border: "1px solid #e2e8f0", background: "#f8fafc", color: "#475569",
                              fontSize: "0.75rem", fontWeight: 600, cursor: "pointer",
                              display: "flex", alignItems: "center", gap: 5,
                            }}
                          >
                            <Banknote size={11} />
                            Đổi sang tiền mặt
                          </button>
                        )}
                        {s.paymentMethod === "Cash" && (
                          <button
                            onClick={() => handleChangePayment(s.id, "BankTransfer", false)}
                            style={{
                              padding: "5px 12px", borderRadius: 7,
                              border: "1px solid #e2e8f0", background: "#f8fafc", color: "#475569",
                              fontSize: "0.75rem", fontWeight: 600, cursor: "pointer",
                              display: "flex", alignItems: "center", gap: 5,
                            }}
                          >
                            <CreditCard size={11} />
                            Đổi sang chuyển khoản
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
