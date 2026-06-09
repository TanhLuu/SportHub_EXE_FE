import { useNavigate } from "react-router-dom";
import { ArrowRight, CalendarClock, CircleDollarSign, Gauge, Users } from "lucide-react";

const kpis = [
  { label: "Tỷ lệ lấp đầy giờ cao điểm", value: "86%", hint: "+12% so với tháng trước", icon: Gauge, color: "#22c55e" },
  { label: "Doanh thu trung bình mỗi ngày", value: "28.5M", hint: "Đã bao gồm 4 môn thể thao", icon: CircleDollarSign, color: "#60a5fa" },
  { label: "Số lượt đặt sân trực tuyến", value: "1,240", hint: "+31% từ kênh online", icon: Users, color: "#a78bfa" },
  { label: "Phiên hoạt động trong ngày", value: "318", hint: "Realtime cập nhật từng sân", icon: CalendarClock, color: "#f59e0b" },
];

const sportMix = [
  { name: "Cầu lông", value: 38 },
  { name: "Pickleball", value: 27 },
  { name: "Tennis", value: 21 },
  { name: "Bóng bàn", value: 14 },
];

export default function StatsPage() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: "100vh", background: "#070d1a", color: "#e2e8f0" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 20px 72px" }}>
        <header className="flex flex-wrap items-center justify-between gap-3" style={{ marginBottom: 28 }}>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="px-4 py-2 rounded-lg border border-slate-600 text-slate-200 hover:bg-slate-800 transition-colors"
          >
            Về trang chủ
          </button>
          <button
            type="button"
            onClick={() => navigate("/contact")}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            Liên hệ tư vấn
          </button>
        </header>

        <section style={{ marginBottom: 28 }}>
          <p style={{ color: "#60a5fa", fontWeight: 700, letterSpacing: "0.08em", fontSize: "0.8rem", textTransform: "uppercase" }}>
            Thống kê
          </p>
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.1rem)", fontWeight: 900, lineHeight: 1.15, marginTop: 8 }}>
            Tổng quan hiệu suất
            <br />
            trung tâm thể thao đa môn
          </h1>
          <p style={{ color: "#94a3b8", marginTop: 14, maxWidth: 760, lineHeight: 1.7 }}>
            Số liệu mẫu bên dưới thể hiện cách HubSport Manager triển khai dashboard: theo dõi lấp đầy sân,
            doanh thu và hành vi đặt lịch trong thời gian thực.
          </p>
        </section>

        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4" style={{ marginBottom: 28 }}>
          {kpis.map((kpi) => (
            <article
              key={kpi.label}
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 14,
                padding: "18px 16px",
              }}
            >
              <div className="flex items-center justify-between" style={{ marginBottom: 10 }}>
                <p style={{ fontSize: "0.8rem", color: "#94a3b8", fontWeight: 600 }}>{kpi.label}</p>
                <kpi.icon size={17} color={kpi.color} />
              </div>
              <p style={{ fontSize: "1.8rem", fontWeight: 900, color: "#f8fafc", lineHeight: 1.1 }}>{kpi.value}</p>
              <p style={{ fontSize: "0.82rem", color: "#60a5fa", marginTop: 8 }}>{kpi.hint}</p>
            </article>
          ))}
        </section>

        <section className="grid lg:grid-cols-2 gap-5" style={{ marginBottom: 30 }}>
          <article
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 14,
              padding: "22px 20px",
            }}
          >
            <h2 style={{ fontSize: "1.1rem", fontWeight: 800, marginBottom: 14 }}>Tỷ trọng đặt sân theo môn</h2>
            <div className="space-y-3">
              {sportMix.map((sport) => (
                <div key={sport.name}>
                  <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
                    <span style={{ color: "#cbd5e1", fontSize: "0.9rem" }}>{sport.name}</span>
                    <span style={{ color: "#93c5fd", fontWeight: 700 }}>{sport.value}%</span>
                  </div>
                  <div style={{ height: 8, background: "rgba(148,163,184,0.25)", borderRadius: 999 }}>
                    <div
                      style={{
                        height: 8,
                        width: `${sport.value}%`,
                        borderRadius: 999,
                        background: "linear-gradient(90deg, #2563eb, #22d3ee)",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 14,
              padding: "22px 20px",
            }}
          >
            <h2 style={{ fontSize: "1.1rem", fontWeight: 800, marginBottom: 14 }}>Chỉ số vận hành khuyến nghị theo dõi</h2>
            <ul className="space-y-2" style={{ color: "#cbd5e1", lineHeight: 1.7 }}>
              <li>Tỷ lệ đúng giờ vào/ra sân theo khung giờ cao điểm.</li>
              <li>Tỷ lệ sự cố thiết bị IoT trên mỗi 100 phiên.</li>
              <li>Doanh thu mỗi khung giờ và mỗi môn thể thao.</li>
              <li>Tỷ lệ đặt lịch online so với đặt tại quầy.</li>
              <li>Mức độ tái sử dụng của khách hàng theo tuần.</li>
            </ul>
          </article>
        </section>

        <button
          type="button"
          onClick={() => navigate("/how-it-works")}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
        >
          Xem cách triển khai <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
