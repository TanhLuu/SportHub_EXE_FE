import { useNavigate } from "react-router-dom";
import { Mail, MapPin, Phone, Send } from "lucide-react";

const channels = [
  {
    icon: Phone,
    title: "Hotline tư vấn",
    value: "0909 888 666",
    note: "Hỗ trợ setup và vận hành 24/7",
  },
  {
    icon: Mail,
    title: "Email hợp tác",
    value: "partnership@hubsport.vn",
    note: "Phản hồi trong 2 giờ làm việc",
  },
  {
    icon: MapPin,
    title: "Văn phòng demo",
    value: "Quận 7, TP.HCM",
    note: "Đặt lịch trải nghiệm giải pháp trực tiếp",
  },
];

export default function ContactPage() {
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
            onClick={() => navigate("/login")}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            Đăng nhập
          </button>
        </header>

        <section style={{ marginBottom: 30 }}>
          <p style={{ color: "#60a5fa", fontWeight: 700, letterSpacing: "0.08em", fontSize: "0.8rem", textTransform: "uppercase" }}>
            Liên hệ
          </p>
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.1rem)", fontWeight: 900, lineHeight: 1.15, marginTop: 8 }}>
            Kết nối với đội ngũ HubSport Manager
          </h1>
          <p style={{ color: "#94a3b8", marginTop: 14, maxWidth: 760, lineHeight: 1.7 }}>
            Cần tư vấn mô hình vận hành cho cầu lông, pickleball, tennis hoặc đa môn? Để lại thông tin,
            đội ngũ sẽ liên hệ để phác thảo lộ trình và chi phí triển khai phù hợp.
          </p>
        </section>

        <section className="grid lg:grid-cols-3 gap-4" style={{ marginBottom: 28 }}>
          {channels.map((item) => (
            <article
              key={item.title}
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 14,
                padding: "18px 16px",
              }}
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(37,99,235,0.2)", marginBottom: 12 }}>
                <item.icon size={19} color="#93c5fd" />
              </div>
              <p style={{ color: "#f8fafc", fontWeight: 700 }}>{item.title}</p>
              <p style={{ color: "#60a5fa", marginTop: 4, fontWeight: 700 }}>{item.value}</p>
              <p style={{ color: "#94a3b8", marginTop: 8, fontSize: "0.9rem" }}>{item.note}</p>
            </article>
          ))}
        </section>

        <section
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 16,
            padding: "22px 20px",
          }}
        >
          <h2 style={{ fontSize: "1.2rem", fontWeight: 800, marginBottom: 14 }}>Yêu cầu demo</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <input
              placeholder="Họ tên"
              className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-3 text-slate-100 placeholder:text-slate-400 outline-none focus:border-blue-500"
            />
            <input
              placeholder="Số điện thoại"
              className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-3 text-slate-100 placeholder:text-slate-400 outline-none focus:border-blue-500"
            />
            <input
              placeholder="Email"
              className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-3 text-slate-100 placeholder:text-slate-400 outline-none focus:border-blue-500"
            />
            <input
              placeholder="Mô hình sân (vd: 6 cầu lông + 2 pickleball)"
              className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-3 text-slate-100 placeholder:text-slate-400 outline-none focus:border-blue-500"
            />
            <textarea
              placeholder="Nhu cầu ưu tiên của bạn"
              rows={4}
              className="md:col-span-2 w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-3 text-slate-100 placeholder:text-slate-400 outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3" style={{ marginTop: 16 }}>
            <p style={{ color: "#94a3b8", fontSize: "0.9rem" }}>
              Bạn có thể submit form demo này với API /contact-request ở giai đoạn tiếp theo.
            </p>
            <button
              type="button"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
            >
              Gửi yêu cầu <Send size={17} />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
