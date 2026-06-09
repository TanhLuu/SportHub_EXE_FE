import { useNavigate } from "react-router-dom";
import { Activity, ArrowRight, CheckCircle2, Cpu, Smartphone, Wifi } from "lucide-react";

const steps = [
  {
    title: "Khảo sát và chuẩn hóa sân",
    description:
      "Xác định loại sân (cầu lông, pickleball, tennis, bóng bàn...), chuẩn hóa mã sân và khu vực vận hành.",
    icon: Activity,
  },
  {
    title: "Lắp đặt thiết bị IoT",
    description:
      "Gắn cảm biến cho từng sân, tích hợp gateway và thiết lập điều kiện theo dõi theo thời gian thực.",
    icon: Cpu,
  },
  {
    title: "Kết nối dashboard",
    description:
      "Đồng bộ dữ liệu về hệ thống HubSport Manager, theo dõi trạng thái sân và phiên chơi tức thì.",
    icon: Wifi,
  },
  {
    title: "Vận hành trên mọi thiết bị",
    description:
      "Quản lý lịch sân, doanh thu và cảnh báo thiết bị ngay trên web hoặc mobile của đội vận hành.",
    icon: Smartphone,
  },
];

export default function HowItWorksPage() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: "100vh", background: "#070d1a", color: "#e2e8f0" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 20px 72px" }}>
        <header className="flex flex-wrap items-center justify-between gap-3" style={{ marginBottom: 30 }}>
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

        <section style={{ marginBottom: 34 }}>
          <p style={{ color: "#60a5fa", fontWeight: 700, letterSpacing: "0.08em", fontSize: "0.8rem", textTransform: "uppercase" }}>
            Cách hoạt động
          </p>
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.2rem)", fontWeight: 900, lineHeight: 1.15, marginTop: 8 }}>
            Triển khai HubSport Manager
            <br />
            trong 4 bước rõ ràng
          </h1>
          <p style={{ color: "#94a3b8", marginTop: 14, maxWidth: 760, lineHeight: 1.7 }}>
            Mục tiêu của quy trình là giúp bạn nhanh chóng đưa mô hình quản lý sân thể thao đa môn vào vận hành,
            với dữ liệu trung tâm và cảnh báo tự động.
          </p>
        </section>

        <section className="grid md:grid-cols-2 gap-5" style={{ marginBottom: 40 }}>
          {steps.map((item, index) => (
            <article
              key={item.title}
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 14,
                padding: "20px 20px 18px",
              }}
            >
              <div className="flex items-center gap-3" style={{ marginBottom: 12 }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(59,130,246,0.2)" }}>
                  <item.icon size={20} color="#93c5fd" />
                </div>
                <p style={{ color: "#60a5fa", fontWeight: 800, fontSize: "0.8rem" }}>BƯỚC 0{index + 1}</p>
              </div>
              <h2 style={{ fontSize: "1.06rem", fontWeight: 700, marginBottom: 10 }}>{item.title}</h2>
              <p style={{ color: "#94a3b8", lineHeight: 1.65 }}>{item.description}</p>
            </article>
          ))}
        </section>

        <section
          style={{
            background: "linear-gradient(135deg, rgba(30,58,138,0.9), rgba(37,99,235,0.85))",
            border: "1px solid rgba(147,197,253,0.35)",
            borderRadius: 16,
            padding: "24px 24px",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 style={{ fontSize: "1.3rem", fontWeight: 800, marginBottom: 8 }}>Kết quả sau khi triển khai</h3>
              <div className="flex flex-col gap-2 text-blue-100">
                {["Giảm thất thoát giờ sân", "Tăng tỷ lệ lấp đầy giờ vàng", "Ra quyết định theo dữ liệu realtime"].map((line) => (
                  <p key={line} className="flex items-center gap-2">
                    <CheckCircle2 size={16} /> {line}
                  </p>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate("/stats")}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white text-blue-700 font-semibold hover:bg-blue-50 transition-colors"
            >
              Xem thống kê <ArrowRight size={18} />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
