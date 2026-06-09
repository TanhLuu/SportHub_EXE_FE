import { useEffect, useState, useMemo } from "react";
import {
  RefreshCw, Search, ChevronDown, ChevronUp,
  Clock, Banknote, QrCode, X, Check,
} from "lucide-react";
import { tableService } from "../services/tableService";
import type { SessionResponse, BilliardPaymentMethod, BilliardPaymentStatus } from "../types/table.types";
import { DashboardLayout } from "../../../shared/components";

// ─── helpers ───────────────────────────────────────────────────────────────
function fmt(iso: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
function fmtDate(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function fmtMoney(n: number | null) {
  if (n == null) return "—";
  return n.toLocaleString("vi-VN") + " ₫";
}
function fmtDuration(min: number | null) {
  if (min == null) return "—";
  if (min < 60) return `${min} phút`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m > 0 ? `${h}g ${m}p` : `${h} giờ`;
}

const METHOD_LABEL: Record<BilliardPaymentMethod, string> = {
  Cash: "Tiền mặt",
  BankTransfer: "Chuyển khoản",
};
const STATUS_BADGE: Record<BilliardPaymentStatus, { label: string; bg: string; color: string }> = {
  Pending:   { label: "Chờ TT",    bg: "#fef9c3", color: "#92400e" },
  Paid:      { label: "Đã TT",     bg: "#dcfce7", color: "#166534" },
  Failed:    { label: "Thất bại",  bg: "#fee2e2", color: "#991b1b" },
  Cancelled: { label: "Huỷ",       bg: "#f1f5f9", color: "#64748b" },
};

// ─── component ─────────────────────────────────────────────────────────────
export default function SessionsHistoryPage() {

  const [sessions, setSessions] = useState<SessionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BilliardPaymentStatus | "All">("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // expanded row
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // saving set for cash confirm
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());

  // QR modal
  const [qrModal, setQrModal] = useState<SessionResponse | null>(null);
  const [qrConfirming, setQrConfirming] = useState(false);

  // ── load ──────────────────────────────────────────────────────────────────
  const load = () => {
    setLoading(true);
    setError(null);
    tableService
      .getAllSessions()
      .then((data) => {
        // sort newest first
        setSessions([...data].sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()));
      })
      .catch(() => setError("Không thể tải lịch sử phiên. Vui lòng thử lại."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // ── filtered list ─────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return sessions.filter((s) => {
      if (search && !s.tableName.toLowerCase().includes(search.toLowerCase()) &&
          !s.startedByUserName.toLowerCase().includes(search.toLowerCase())) return false;
      if (statusFilter !== "All" && s.paymentStatus !== statusFilter) return false;
      if (dateFrom && fmtDate(s.startTime) < dateFrom) return false;
      if (dateTo && fmtDate(s.startTime) > dateTo) return false;
      return true;
    });
  }, [sessions, search, statusFilter, dateFrom, dateTo]);

  // ── stats ─────────────────────────────────────────────────────────────────
  const totalRevenue = useMemo(
    () => filtered.filter((s) => s.paymentStatus === "Paid").reduce((acc, s) => acc + (s.totalPrice ?? 0), 0),
    [filtered]
  );
  const pendingCount = useMemo(() => filtered.filter((s) => s.status === "Completed" && s.paymentStatus === "Pending").length, [filtered]);

  // ── payment action ────────────────────────────────────────────────────────
  const handleMarkPaid = async (session: SessionResponse) => {
    const method = session.paymentMethod ?? "Cash";
    setSavingIds((s) => new Set(s).add(session.id));
    try {
      await tableService.updatePayment(session.id, method as BilliardPaymentMethod, true);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === session.id
            ? { ...s, paymentStatus: "Paid", paymentMethod: method as BilliardPaymentMethod }
            : s
        )
      );
    } catch {
      // keep button enabled on failure
    } finally {
      setSavingIds((s) => { const n = new Set(s); n.delete(session.id); return n; });
    }
  };

  // Called from QR modal "Xác nhận đã chuyển khoản"
  const handleConfirmQr = async () => {
    if (!qrModal) return;
    setQrConfirming(true);
    try {
      await tableService.updatePayment(qrModal.id, "BankTransfer", true);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === qrModal.id
            ? { ...s, paymentStatus: "Paid", paymentMethod: "BankTransfer" }
            : s
        )
      );
      setSavingIds((s) => { const n = new Set(s); n.delete(qrModal.id); return n; });
      setQrModal(null);
    } catch {
      alert("Không thể xác nhận thanh toán. Vui lòng thử lại.");
    } finally {
      setQrConfirming(false);
    }
  };

  // Called from QR modal "Đổi sang tiền mặt"
  const handleQrSwitchCash = async () => {
    if (!qrModal) return;
    setQrConfirming(true);
    try {
      await tableService.updatePayment(qrModal.id, "Cash", true);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === qrModal.id
            ? { ...s, paymentStatus: "Paid", paymentMethod: "Cash" }
            : s
        )
      );
      setSavingIds((s) => { const n = new Set(s); n.delete(qrModal.id); return n; });
      setQrModal(null);
    } catch {
      alert("Không thể xác nhận thanh toán. Vui lòng thử lại.");
    } finally {
      setQrConfirming(false);
    }
  };

  // ─── render ───────────────────────────────────────────────────────────────
  return (
    <DashboardLayout>
    <div style={{ padding: "24px" }}>
      {/* ── Header ── */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <h1 style={{ fontSize: "1.375rem", fontWeight: 800, color: "#1e293b", margin: 0 }}>
              Lịch sử phiên chơi
            </h1>
            <p style={{ fontSize: "0.8125rem", color: "#64748b", margin: "4px 0 0" }}>
              Toàn bộ phiên chơi trên hệ thống
            </p>
          </div>
          <button
            onClick={load}
            disabled={loading}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "7px 14px", borderRadius: 8,
              background: "#f1f5f9", border: "1px solid #e2e8f0",
              cursor: "pointer", fontSize: "0.8125rem", color: "#475569",
            }}
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Làm mới
          </button>
        </div>

        {/* ── Stats ── */}
        <div style={{ display: "flex", gap: 16, marginTop: 16, flexWrap: "wrap" }}>
          {[
            { label: "Tổng phiên", value: filtered.length, color: "#6366f1" },
            { label: "Doanh thu (đã TT)", value: fmtMoney(totalRevenue), color: "#16a34a" },
            { label: "Chờ thanh toán", value: pendingCount, color: "#d97706" },
          ].map(({ label, value, color }) => (
            <div key={label} style={{
              flex: "1 1 160px", background: "#fff", borderRadius: 12,
              padding: "14px 18px", border: "1px solid #e2e8f0",
              borderLeft: `4px solid ${color}`,
            }}>
              <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase" }}>{label}</div>
              <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#1e293b", marginTop: 4 }}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Filters ── */}
      <div style={{
        background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0",
        padding: "14px 18px", marginBottom: 16,
        display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center",
      }}>
        <div style={{ position: "relative", flex: "1 1 200px" }}>
          <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên bàn, nhân viên..."
            style={{
              width: "100%", paddingLeft: 32, paddingRight: 10, paddingTop: 7, paddingBottom: 7,
              border: "1px solid #e2e8f0", borderRadius: 8, fontSize: "0.8125rem",
              outline: "none", boxSizing: "border-box",
            }}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as BilliardPaymentStatus | "All")}
          style={{
            flex: "0 0 150px", padding: "7px 10px", border: "1px solid #e2e8f0",
            borderRadius: 8, fontSize: "0.8125rem", outline: "none", background: "#fff",
          }}
        >
          <option value="All">Tất cả trạng thái</option>
          <option value="Pending">Chờ TT</option>
          <option value="Paid">Đã TT</option>
          <option value="Failed">Thất bại</option>
          <option value="Cancelled">Huỷ</option>
        </select>
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          style={{
            flex: "0 0 140px", padding: "7px 10px", border: "1px solid #e2e8f0",
            borderRadius: 8, fontSize: "0.8125rem", outline: "none",
          }}
        />
        <span style={{ color: "#94a3b8", fontSize: "0.8125rem" }}>→</span>
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          style={{
            flex: "0 0 140px", padding: "7px 10px", border: "1px solid #e2e8f0",
            borderRadius: 8, fontSize: "0.8125rem", outline: "none",
          }}
        />
        {(search || statusFilter !== "All" || dateFrom || dateTo) && (
          <button
            onClick={() => {
              setSearch("");
              setStatusFilter("All");
              setDateFrom("");
              setDateTo("");
            }}
            style={{
              display: "flex", alignItems: "center", gap: 4,
              padding: "6px 10px", borderRadius: 8,
              background: "#f1f5f9", border: "1px solid #e2e8f0",
              cursor: "pointer", fontSize: "0.8125rem", color: "#64748b",
            }}
          >
            <X size={12} /> Xoá lọc
          </button>
        )}
      </div>

      {/* ── Table ── */}
      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", overflow: "hidden" }}>
        {loading && (
          <div style={{ padding: 48, textAlign: "center", color: "#94a3b8" }}>
            <RefreshCw size={24} className="animate-spin" style={{ margin: "0 auto 8px" }} />
            Đang tải...
          </div>
        )}
        {error && (
          <div style={{ padding: 32, textAlign: "center", color: "#ef4444" }}>{error}</div>
        )}
        {!loading && !error && filtered.length === 0 && (
          <div style={{ padding: 48, textAlign: "center", color: "#94a3b8" }}>
            <Clock size={32} style={{ margin: "0 auto 8px", opacity: 0.4 }} />
            <p>Không có phiên chơi nào.</p>
          </div>
        )}
        {!loading && !error && filtered.length > 0 && (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8125rem" }}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0" }}>
                  {["#", "Bàn", "Nhân viên", "Bắt đầu", "Kết thúc", "Thời lượng", "Tổng tiền", "HTTT", "Trạng thái TT", ""].map((h) => (
                    <th key={h} style={{
                      padding: "10px 14px", textAlign: "left", fontWeight: 700,
                      color: "#64748b", whiteSpace: "nowrap", fontSize: "0.75rem",
                      letterSpacing: "0.04em", textTransform: "uppercase",
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, idx) => {
                  const expanded = expandedId === s.id;
                  const badge = s.paymentStatus ? STATUS_BADGE[s.paymentStatus] : null;
                  // only allow payment confirmation on completed (stopped) sessions
                  const canUpdate = s.status === "Completed" && s.paymentStatus !== "Paid";
                  const isSaving = savingIds.has(s.id);

                  return (
                    <>
                      <tr
                        key={s.id}
                        onClick={() => setExpandedId(expanded ? null : s.id)}
                        style={{
                          borderBottom: expanded ? "none" : "1px solid #f1f5f9",
                          background: expanded ? "#f8fafc" : idx % 2 === 0 ? "#fff" : "#fafafa",
                          cursor: "pointer",
                          transition: "background 0.15s",
                        }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = "#f0f9ff"; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = expanded ? "#f8fafc" : idx % 2 === 0 ? "#fff" : "#fafafa"; }}
                      >
                        <td style={{ padding: "11px 14px", color: "#94a3b8", fontWeight: 600 }}>{idx + 1}</td>
                        <td style={{ padding: "11px 14px", fontWeight: 700, color: "#1e293b" }}>{s.tableName}</td>
                        <td style={{ padding: "11px 14px", color: "#475569" }}>{s.startedByUserName}</td>
                        <td style={{ padding: "11px 14px", color: "#475569", whiteSpace: "nowrap" }}>{fmt(s.startTime)}</td>
                        <td style={{ padding: "11px 14px", color: "#475569", whiteSpace: "nowrap" }}>{fmt(s.endTime)}</td>
                        <td style={{ padding: "11px 14px", color: "#475569" }}>{fmtDuration(s.durationMinutes)}</td>
                        <td style={{ padding: "11px 14px", fontWeight: 700, color: "#1e293b" }}>{fmtMoney(s.totalPrice)}</td>
                        <td style={{ padding: "11px 14px" }}>
                          {s.paymentMethod ? (
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                              {s.paymentMethod === "Cash" ? <Banknote size={13} /> : <QrCode size={13} />}
                              {METHOD_LABEL[s.paymentMethod]}
                            </span>
                          ) : "—"}
                        </td>
                        <td style={{ padding: "11px 14px" }}>
                          {badge ? (
                            <span style={{
                              display: "inline-block", padding: "2px 10px", borderRadius: 20,
                              background: badge.bg, color: badge.color,
                              fontWeight: 700, fontSize: "0.75rem",
                            }}>{badge.label}</span>
                          ) : "—"}
                        </td>
                        <td style={{ padding: "11px 14px", textAlign: "right" }}>
                          {expanded
                            ? <ChevronUp size={15} style={{ color: "#6366f1" }} />
                            : <ChevronDown size={15} style={{ color: "#94a3b8" }} />
                          }
                        </td>
                      </tr>

                      {/* ── Expanded row ── */}
                      {expanded && (
                        <tr key={`${s.id}-expanded`} style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0" }}>
                          <td colSpan={10} style={{ padding: "0 14px 18px" }}>
                            <div style={{
                              display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                              gap: 12, marginBottom: 14, paddingTop: 12,
                            }}>
                              {[
                                { label: "Trạng thái phiên", value: s.status === "Active" ? "Đang chơi" : "Đã kết thúc" },
                                { label: "Ghi chú", value: s.note || "Không có" },
                              ].map(({ label, value }) => (
                                <div key={label} style={{ background: "#fff", borderRadius: 8, padding: "10px 14px", border: "1px solid #e2e8f0" }}>
                                  <div style={{ fontSize: "0.7rem", color: "#94a3b8", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</div>
                                  <div style={{ fontSize: "0.875rem", color: "#1e293b", marginTop: 3, wordBreak: "break-all" }}>{value}</div>
                                </div>
                              ))}
                            </div>

                            {/* Payment action — visible when not yet paid */}
                            {canUpdate && (
                              <div style={{
                                background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10,
                                padding: "12px 16px", display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center",
                              }}>
                                <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#92400e" }}>
                                  Xác nhận thanh toán:
                                </span>
                                <button
                                  onClick={() => handleMarkPaid({ ...s, paymentMethod: "Cash" })}
                                  disabled={isSaving}
                                  style={{
                                    display: "flex", alignItems: "center", gap: 6,
                                    padding: "7px 14px", borderRadius: 8,
                                    background: "#fff", border: "1.5px solid #d1d5db",
                                    cursor: isSaving ? "not-allowed" : "pointer",
                                    color: "#374151", fontWeight: 600, fontSize: "0.8125rem",
                                  }}
                                >
                                  <Banknote size={14} />
                                  Tiền mặt
                                </button>
                                <button
                                  onClick={() => setQrModal(s)}
                                  disabled={isSaving}
                                  style={{
                                    display: "flex", alignItems: "center", gap: 6,
                                    padding: "7px 14px", borderRadius: 8,
                                    background: "#eff6ff", border: "1.5px solid #bfdbfe",
                                    cursor: isSaving ? "not-allowed" : "pointer",
                                    color: "#1d4ed8", fontWeight: 600, fontSize: "0.8125rem",
                                  }}
                                >
                                  <QrCode size={14} />
                                  Chuyển khoản QR
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Footer count ── */}
      {!loading && !error && (
        <p style={{ textAlign: "right", fontSize: "0.75rem", color: "#94a3b8", marginTop: 10 }}>
          Hiển thị {filtered.length} / {sessions.length} phiên
        </p>
      )}
      {/* ════ QR Payment Modal ════ */}
      {qrModal && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(15,23,42,0.55)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100,
        }}>
          <div style={{
            background: "#fff", borderRadius: 16, padding: 28,
            width: "100%", maxWidth: 400,
            boxShadow: "0 24px 64px rgba(15,23,42,0.2)",
          }}>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{
                width: 56, height: 56, borderRadius: "50%", background: "#eff6ff",
                display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px",
              }}>
                <QrCode size={26} color="#2563eb" />
              </div>
              <h2 style={{ fontSize: "1.0625rem", fontWeight: 800, color: "#1e293b", marginBottom: 4 }}>
                Thanh toán chuyển khoản
              </h2>
              <p style={{ fontSize: "0.8125rem", color: "#64748b" }}>{qrModal.tableName}</p>
            </div>

            <div style={{
              background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 12,
              padding: "16px", textAlign: "center", marginBottom: 18,
            }}>
              <p style={{ fontSize: "0.75rem", color: "#2563eb", fontWeight: 600, marginBottom: 4 }}>Tổng tiền thanh toán</p>
              <p style={{ fontSize: "1.75rem", fontWeight: 900, color: "#1d4ed8" }}>
                {fmtMoney(qrModal.totalPrice)}
              </p>
              {qrModal.durationMinutes != null && (
                <p style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: 4 }}>{qrModal.durationMinutes} phút chơi</p>
              )}
            </div>

            <div style={{
              background: "#f8fafc", borderRadius: 10, padding: "12px 14px",
              marginBottom: 20, fontSize: "0.8125rem", color: "#475569",
            }}>
              <p style={{ fontWeight: 700, color: "#334155", marginBottom: 6 }}>Thông tin chuyển khoản</p>
              <p>Nội dung: <span style={{ fontFamily: "monospace", fontWeight: 700, color: "#1e293b" }}>BIDA-{qrModal.id.slice(0, 8).toUpperCase()}</span></p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button
                onClick={handleConfirmQr}
                disabled={qrConfirming}
                style={{
                  padding: "11px 0", borderRadius: 10, border: "none",
                  background: qrConfirming ? "#e2e8f0" : "#16a34a",
                  color: qrConfirming ? "#94a3b8" : "#fff",
                  fontSize: "0.9375rem", fontWeight: 700,
                  cursor: qrConfirming ? "not-allowed" : "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                }}
              >
                <Check size={16} />
                {qrConfirming ? "Đang xác nhận..." : "Xác nhận đã chuyển khoản"}
              </button>
              <button
                onClick={handleQrSwitchCash}
                disabled={qrConfirming}
                style={{
                  padding: "9px 0", borderRadius: 10, border: "1.5px solid #e2e8f0",
                  background: "#fff", color: "#475569",
                  fontSize: "0.8125rem", fontWeight: 600,
                  cursor: qrConfirming ? "not-allowed" : "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                }}
              >
                <Banknote size={14} />
                Đổi sang tiền mặt
              </button>
              <button
                onClick={() => setQrModal(null)}
                disabled={qrConfirming}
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
    </div>
    </DashboardLayout>
  );
}
