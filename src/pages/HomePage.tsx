import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useSpring, useTransform, animate } from "motion/react";
import { useNavigate } from "react-router-dom";
import {
  CircleDot,
  Wifi,
  BarChart2,
  History,
  Zap,
  Shield,
  ArrowRight,
  Play,
  ChevronDown,
  Activity,
  Battery,
  Check,
  Star,
  TrendingUp,
  Clock,
  Users,
  Globe,
} from "lucide-react";

function Counter({ to, duration = 2, suffix = "" }: { to: number; duration?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => Math.floor(v).toLocaleString() + suffix);

  useEffect(() => {
    if (isInView) {
      animate(count, to, { duration, ease: "easeOut" });
    }
  }, [isInView, count, to, duration]);

  return <motion.span ref={ref}>{rounded}</motion.span>;
}

function FloatingOrb({
  size,
  x,
  y,
  delay,
  color,
}: {
  size: number;
  x: string;
  y: string;
  delay: number;
  color: string;
}) {
  return (
    <motion.div
      style={{
        position: "absolute",
        width: size,
        height: size,
        borderRadius: "50%",
        background: color,
        left: x,
        top: y,
        filter: `blur(${size * 0.35}px)`,
        pointerEvents: "none",
      }}
      animate={{ y: [-20, 20, -20], x: [-10, 10, -10], scale: [1, 1.1, 1] }}
      transition={{ duration: 8 + delay, repeat: Infinity, ease: "easeInOut", delay }}
    />
  );
}

function FadeUp({
  children,
  delay = 0,
  className = "",
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      style={style}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function TiltCard({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springConfig = { stiffness: 200, damping: 20 };
  const rx = useSpring(rotateX, springConfig);
  const ry = useSpring(rotateY, springConfig);

  const onMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    rotateX.set(((e.clientY - cy) / rect.height) * -12);
    rotateY.set(((e.clientX - cx) / rect.width) * 12);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={() => {
        rotateX.set(0);
        rotateY.set(0);
      }}
      style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d", perspective: 800, ...style }}
    >
      {children}
    </motion.div>
  );
}

const TABLES = [1, 2, 3, 4, 5, 6, 7, 8];
const PLAYING = [1, 3, 6, 7];

function TableMap() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((p) => p + 1), 1800);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
      {TABLES.map((id, i) => {
        const isPlaying = PLAYING.includes(id);
        return (
          <motion.div
            key={id}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.08, duration: 0.4, ease: "backOut" }}
            style={{
              borderRadius: 12,
              border: isPlaying ? "1.5px solid rgba(74,222,128,0.5)" : "1.5px solid rgba(255,255,255,0.1)",
              background: isPlaying ? "rgba(16,185,129,0.12)" : "rgba(255,255,255,0.04)",
              padding: "14px 8px",
              textAlign: "center",
            }}
          >
            <div style={{ position: "relative", width: 32, height: 32, margin: "0 auto 8px" }}>
              {isPlaying && (
                <motion.div
                  style={{
                    position: "absolute",
                    inset: -4,
                    borderRadius: "50%",
                    border: "2px solid rgba(74,222,128,0.5)",
                  }}
                  animate={{ scale: [1, 1.5, 1], opacity: [0.8, 0, 0.8] }}
                  transition={{ duration: 2, repeat: Infinity, delay: (tick * 0.3 + i * 0.2) % 1 }}
                />
              )}
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: isPlaying ? "rgba(16,185,129,0.25)" : "rgba(255,255,255,0.08)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <CircleDot size={15} color={isPlaying ? "#4ade80" : "#475569"} />
              </div>
            </div>
            <p style={{ fontSize: "0.6875rem", fontWeight: 700, color: isPlaying ? "#4ade80" : "#64748b" }}>
              Sân {id}
            </p>
            <p style={{ fontSize: "0.5625rem", color: isPlaying ? "#86efac" : "#475569", marginTop: 2 }}>
              {isPlaying ? "Đang chơi" : "Trống"}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}

const IOT_DEVICES = [
  { id: "SNS-T01", table: "Sân 1", status: "online", bat: 87, signal: 92 },
  { id: "SNS-T03", table: "Sân 3", status: "warning", bat: 18, signal: 61 },
  { id: "SNS-T05", table: "Sân 5", status: "offline", bat: 0, signal: 0 },
  { id: "SNS-T07", table: "Sân 7", status: "online", bat: 83, signal: 85 },
] as const;

function LiveDeviceCard({ dev, delay }: { dev: (typeof IOT_DEVICES)[number]; delay: number }) {
  const statusColor = dev.status === "online" ? "#4ade80" : dev.status === "warning" ? "#fbbf24" : "#f87171";
  const statusBg =
    dev.status === "online" ? "rgba(74,222,128,0.12)" : dev.status === "warning" ? "rgba(251,191,36,0.12)" : "rgba(248,113,113,0.12)";
  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.5, ease: "easeOut" }}
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 10,
        padding: "12px 14px",
        display: "flex",
        alignItems: "center",
        gap: 12,
      }}
    >
      <div
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: statusColor,
          flexShrink: 0,
          boxShadow: `0 0 8px ${statusColor}`,
        }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "#e2e8f0" }}>{dev.id}</p>
        <p style={{ fontSize: "0.625rem", color: "#64748b", marginTop: 1 }}>{dev.table}</p>
      </div>
      {dev.bat > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 3, fontSize: "0.625rem", color: "#64748b" }}>
          <Battery size={10} color={dev.bat < 30 ? "#f87171" : "#4ade80"} />
          {dev.bat}%
        </div>
      )}
      <span
        style={{
          fontSize: "0.5625rem",
          fontWeight: 700,
          padding: "2px 7px",
          borderRadius: 10,
          background: statusBg,
          color: statusColor,
        }}
      >
        {dev.status.toUpperCase()}
      </span>
    </motion.div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [navScrolled, setNavScrolled] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const features = [
    {
      icon: Wifi,
      title: "IoT Real-time",
      desc: "Cảm biến chuyển động kết nối MQTT theo dõi từng sân theo thời gian thực, tự động phát hiện phiên chơi.",
      color: "#60a5fa",
      bg: "rgba(96,165,250,0.12)",
      border: "rgba(96,165,250,0.25)",
    },
    {
      icon: Activity,
      title: "Live Dashboard",
      desc: "Giao diện quản lý trực quan hiển thị trạng thái tất cả sân, thiết bị và doanh thu ngay lập tức.",
      color: "#4ade80",
      bg: "rgba(74,222,128,0.12)",
      border: "rgba(74,222,128,0.25)",
    },
    {
      icon: BarChart2,
      title: "Revenue Reports",
      desc: "Biểu đồ doanh thu theo ngày/tuần/tháng, phân tích hiệu suất từng sân, xuất báo cáo PDF.",
      color: "#a78bfa",
      bg: "rgba(167,139,250,0.12)",
      border: "rgba(167,139,250,0.25)",
    },
    {
      icon: History,
      title: "Session Tracking",
      desc: "Tự động ghi nhận phiên chơi, tính tiền theo giờ, lưu trữ lịch sử và xuất hóa đơn.",
      color: "#f97316",
      bg: "rgba(249,115,22,0.12)",
      border: "rgba(249,115,22,0.25)",
    },
    {
      icon: Shield,
      title: "Bảo mật & Phân quyền",
      desc: "Hệ thống phân quyền Admin / Manager / Staff, bảo vệ dữ liệu kinh doanh quan trọng của bạn.",
      color: "#fb7185",
      bg: "rgba(251,113,133,0.12)",
      border: "rgba(251,113,133,0.25)",
    },
    {
      icon: Zap,
      title: "Smart Automation",
      desc: "Tự động bật/tắt đèn khu vực, gửi thông báo cảnh báo thiết bị, tự khởi động lại khi mất kết nối.",
      color: "#fbbf24",
      bg: "rgba(251,191,36,0.12)",
      border: "rgba(251,191,36,0.25)",
    },
  ];

  const stats = [
    { value: 500, suffix: "+", label: "CLB thể thao tin dùng", icon: Users },
    { value: 12000, suffix: "+", label: "Phiên/tháng theo dõi", icon: CircleDot },
    { value: 99.8, suffix: "%", label: "Uptime đảm bảo", icon: TrendingUp },
    { value: 24, suffix: "/7", label: "Hỗ trợ kỹ thuật", icon: Clock },
  ];

  const steps = [
    {
      n: "01",
      title: "Lắp đặt cảm biến",
      desc: "Gắn cảm biến IoT vào mỗi sân. Plug & play, không cần kỹ thuật viên chuyên sâu.",
    },
    {
      n: "02",
      title: "Kết nối mạng",
      desc: "Cảm biến tự kết nối qua WiFi vào gateway. Hệ thống online trong vài phút.",
    },
    {
      n: "03",
      title: "Quản lý trực tuyến",
      desc: "Truy cập dashboard trên trình duyệt bất kỳ. Theo dõi, quản lý, báo cáo mọi lúc mọi nơi.",
    },
  ];

  return (
    <div style={{ background: "#080e1a", color: "#e2e8f0", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          padding: "0 40px",
          height: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: navScrolled ? "rgba(8,14,26,0.85)" : "transparent",
          backdropFilter: navScrolled ? "blur(14px)" : "none",
          borderBottom: navScrolled ? "1px solid rgba(255,255,255,0.07)" : "none",
          transition: "all 0.3s",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 9,
              background: "linear-gradient(135deg,#2563eb,#1d4ed8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 14px rgba(37,99,235,0.5)",
            }}
          >
            <CircleDot size={18} color="#fff" />
          </div>
          <span style={{ fontWeight: 800, fontSize: "1.0625rem", color: "#fff" }}>HubSport Manager</span>
        </div>

        <div className="hidden md:flex" style={{ gap: 20 }}>
          <a
            href="#features"
            style={{
              fontSize: "0.875rem",
              fontWeight: 500,
              color: "#94a3b8",
              textDecoration: "none",
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "#94a3b8";
            }}
          >
            Tính năng
          </a>
          <button
            type="button"
            onClick={() => navigate("/how-it-works")}
            style={{
              fontSize: "0.875rem",
              fontWeight: 500,
              color: "#94a3b8",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "#94a3b8";
            }}
          >
            Cách hoạt động
          </button>
          <button
            type="button"
            onClick={() => navigate("/stats")}
            style={{
              fontSize: "0.875rem",
              fontWeight: 500,
              color: "#94a3b8",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "#94a3b8";
            }}
          >
            Thống kê
          </button>
          <button
            type="button"
            onClick={() => navigate("/contact")}
            style={{
              fontSize: "0.875rem",
              fontWeight: 500,
              color: "#94a3b8",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "#94a3b8";
            }}
          >
            Liên hệ
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center" }}>
          <button
            onClick={() => navigate("/login")}
            style={{
              padding: "8px 18px",
              background: "none",
              border: "1px solid rgba(255,255,255,0.18)",
              borderRadius: 8,
              color: "#e2e8f0",
              fontSize: "0.875rem",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#2563eb";
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)";
              e.currentTarget.style.color = "#e2e8f0";
            }}
          >
            Đăng nhập
          </button>
        </div>
      </motion.nav>

      <section
        ref={heroRef}
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          padding: "100px 24px 60px",
          overflow: "hidden",
        }}
      >
        <motion.div
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          animate={{
            background: [
              "radial-gradient(ellipse 80% 60% at 20% 30%, rgba(37,99,235,0.18) 0%, transparent 65%), radial-gradient(ellipse 60% 40% at 80% 70%, rgba(99,102,241,0.12) 0%, transparent 65%)",
              "radial-gradient(ellipse 80% 60% at 40% 60%, rgba(37,99,235,0.22) 0%, transparent 65%), radial-gradient(ellipse 60% 40% at 60% 20%, rgba(99,102,241,0.15) 0%, transparent 65%)",
              "radial-gradient(ellipse 80% 60% at 20% 30%, rgba(37,99,235,0.18) 0%, transparent 65%), radial-gradient(ellipse 60% 40% at 80% 70%, rgba(99,102,241,0.12) 0%, transparent 65%)",
            ],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />

        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
            maskImage: "radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%)",
          }}
        />

        <FloatingOrb size={400} x="5%" y="10%" delay={0} color="rgba(37,99,235,0.12)" />
        <FloatingOrb size={300} x="70%" y="60%" delay={2} color="rgba(99,102,241,0.1)" />
        <FloatingOrb size={200} x="85%" y="5%" delay={1} color="rgba(96,165,250,0.1)" />
        <FloatingOrb size={250} x="30%" y="70%" delay={3} color="rgba(16,185,129,0.07)" />

        <div
          style={{
            maxWidth: 1100,
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            position: "relative",
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 16px",
              borderRadius: 20,
              border: "1px solid rgba(96,165,250,0.3)",
              background: "rgba(96,165,250,0.08)",
              marginBottom: 28,
            }}
          >
            <motion.span
              style={{ width: 7, height: 7, borderRadius: "50%", background: "#4ade80", display: "inline-block" }}
              animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#93c5fd" }}>
              IoT-Powered Multi-Sport Venue Management
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            style={{
              fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
              fontWeight: 900,
              lineHeight: 1.1,
              marginBottom: 24,
              letterSpacing: "-0.03em",
            }}
          >
            Quản lý trung tâm thể thao{" "}
            <span style={{ position: "relative", display: "inline-block" }}>
              <motion.span
                style={{
                  background: "linear-gradient(135deg, #60a5fa, #818cf8, #a78bfa)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
                animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                thông minh
              </motion.span>

              <motion.svg
                viewBox="0 0 300 12"
                style={{ position: "absolute", bottom: -6, left: 0, width: "100%", overflow: "visible" }}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.8, delay: 1 }}
              >
                <motion.path
                  d="M 0 8 Q 75 2 150 8 Q 225 14 300 8"
                  fill="none"
                  stroke="url(#ug)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="ug" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#60a5fa" />
                    <stop offset="100%" stopColor="#a78bfa" />
                  </linearGradient>
                </defs>
              </motion.svg>
            </span>
            <br />
            với công nghệ IoT
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            style={{
              fontSize: "clamp(1rem, 2vw, 1.1875rem)",
              color: "#94a3b8",
              maxWidth: 640,
              lineHeight: 1.7,
              marginBottom: 40,
            }}
          >
            Theo dõi từng sân <strong style={{ color: "#e2e8f0" }}>thời gian thực</strong>, giám sát thiết bị cảm biến,
            quản lý phiên chơi và doanh thu - tất cả trên một nền tảng duy nhất.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55 }}
            style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center", marginBottom: 60 }}
          >
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 8px 32px rgba(37,99,235,0.6)" }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/login")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                padding: "14px 32px",
                background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
                border: "none",
                borderRadius: 12,
                color: "#fff",
                fontSize: "1rem",
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: "0 4px 20px rgba(37,99,235,0.45)",
              }}
            >
              Bắt đầu ngay <ArrowRight size={18} />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.04, background: "rgba(255,255,255,0.08)" }}
              whileTap={{ scale: 0.97 }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                padding: "14px 28px",
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 12,
                color: "#e2e8f0",
                fontSize: "1rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <Play size={16} fill="currentColor" /> Xem demo
            </motion.button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
            style={{
              width: "100%",
              maxWidth: 900,
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 20,
              overflow: "hidden",
              boxShadow: "0 40px 100px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05)",
            }}
          >
            <div
              style={{
                background: "rgba(255,255,255,0.05)",
                borderBottom: "1px solid rgba(255,255,255,0.07)",
                padding: "10px 16px",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <div style={{ display: "flex", gap: 6 }}>
                {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
                  <div key={c} style={{ width: 11, height: 11, borderRadius: "50%", background: c }} />
                ))}
              </div>
              <div
                style={{
                  flex: 1,
                  margin: "0 16px",
                  background: "rgba(255,255,255,0.06)",
                  borderRadius: 6,
                  height: 24,
                  display: "flex",
                  alignItems: "center",
                  padding: "0 10px",
                }}
              >
                <span style={{ fontSize: "0.6875rem", color: "#64748b" }}>hubsportmanager.app/dashboard</span>
              </div>
            </div>

            <div style={{ display: "flex", height: 360, overflow: "hidden" }}>
              <div
                style={{
                  width: 180,
                  background: "#0d1528",
                  borderRight: "1px solid rgba(255,255,255,0.07)",
                  padding: "16px 10px",
                  flexShrink: 0,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 20, padding: "0 8px" }}>
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      background: "#2563eb",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <CircleDot size={13} color="#fff" />
                  </div>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#e2e8f0" }}>HubSport Manager</span>
                </div>
                {[
                  { icon: "●", label: "Dashboard", active: true },
                  { icon: "◈", label: "Sport Courts" },
                  { icon: "⊙", label: "Sessions" },
                  { icon: "⌁", label: "IoT Devices" },
                  { icon: "↗", label: "Reports" },
                ].map((item) => (
                  <div
                    key={item.label}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "7px 10px",
                      borderRadius: 7,
                      marginBottom: 2,
                      background: item.active ? "#1d3461" : "transparent",
                    }}
                  >
                    <span style={{ fontSize: "0.625rem", color: item.active ? "#60a5fa" : "#475569" }}>{item.icon}</span>
                    <span
                      style={{
                        fontSize: "0.6875rem",
                        fontWeight: item.active ? 700 : 400,
                        color: item.active ? "#93c5fd" : "#475569",
                      }}
                    >
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>

              <div
                style={{
                  flex: 1,
                  padding: 16,
                  background: "#080e1a",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  overflow: "hidden",
                }}
              >
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
                  {[
                    { label: "Sân đang hoạt động", value: "3/8", color: "#60a5fa" },
                    { label: "Doanh thu", value: "$65", color: "#4ade80" },
                    { label: "Phiên hôm nay", value: "11", color: "#a78bfa" },
                    { label: "IoT Online", value: "10/12", color: "#4ade80" },
                  ].map((card) => (
                    <div
                      key={card.label}
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.07)",
                        borderRadius: 8,
                        padding: "8px 10px",
                      }}
                    >
                      <p style={{ fontSize: "0.875rem", fontWeight: 800, color: card.color }}>{card.value}</p>
                      <p style={{ fontSize: "0.5rem", color: "#475569", marginTop: 2 }}>{card.label}</p>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    flex: 1,
                    background: "rgba(255,255,255,0.02)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: 10,
                    padding: 12,
                  }}
                >
                  <p style={{ fontSize: "0.6875rem", fontWeight: 700, color: "#64748b", marginBottom: 10 }}>
                    Trạng thái sân thể thao
                  </p>
                  <TableMap />
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          style={{
            position: "absolute",
            bottom: 32,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
          }}
        >
          <span
            style={{
              fontSize: "0.6875rem",
              color: "#475569",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            Cuộn để khám phá
          </span>
          <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
            <ChevronDown size={18} color="#475569" />
          </motion.div>
        </motion.div>
      </section>

      <section style={{ padding: "80px 24px", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((s, i) => (
              <FadeUp key={s.label} delay={i * 0.1}>
                <div
                  style={{
                    textAlign: "center",
                    padding: "28px 16px",
                    background: "rgba(255,255,255,0.02)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: 14,
                  }}
                >
                  <s.icon size={20} color="#2563eb" style={{ margin: "0 auto 12px" }} />
                  <p style={{ fontSize: "clamp(2rem,4vw,2.75rem)", fontWeight: 900, color: "#fff", lineHeight: 1 }}>
                    <Counter to={s.value} suffix={s.suffix} duration={2.5} />
                  </p>
                  <p style={{ fontSize: "0.875rem", color: "#64748b", marginTop: 6, fontWeight: 500 }}>{s.label}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      <section id="features" style={{ padding: "80px 24px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <FadeUp>
            <div style={{ textAlign: "center", marginBottom: 56 }}>
              <p
                style={{
                  fontSize: "0.8125rem",
                  fontWeight: 700,
                  color: "#60a5fa",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  marginBottom: 12,
                }}
              >
                Tính năng nổi bật
              </p>
              <h2 style={{ fontSize: "clamp(1.75rem, 4vw, 2.625rem)", fontWeight: 800, color: "#fff", lineHeight: 1.2 }}>
                Mọi thứ bạn cần để
                <br />
                <span
                  style={{
                    background: "linear-gradient(135deg,#60a5fa,#a78bfa)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  quản lý chuyên nghiệp
                </span>
              </h2>
            </div>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <FadeUp key={f.title} delay={i * 0.08}>
                <TiltCard style={{ height: "100%" }}>
                  <motion.div
                    whileHover={{ borderColor: f.border }}
                    style={{
                      height: "100%",
                      background: "rgba(255,255,255,0.02)",
                      border: "1px solid rgba(255,255,255,0.07)",
                      borderRadius: 14,
                      padding: "24px",
                      transition: "border-color 0.2s",
                      position: "relative",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 1,
                        background: `linear-gradient(90deg, transparent, ${f.color}40, transparent)`,
                      }}
                    />

                    <div
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 12,
                        background: f.bg,
                        border: `1px solid ${f.border}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: 18,
                      }}
                    >
                      <f.icon size={22} color={f.color} />
                    </div>
                    <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#f1f5f9", marginBottom: 10 }}>{f.title}</h3>
                    <p style={{ fontSize: "0.875rem", color: "#64748b", lineHeight: 1.65 }}>{f.desc}</p>
                  </motion.div>
                </TiltCard>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: "80px 24px", background: "rgba(255,255,255,0.015)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", flexWrap: "wrap", gap: 56, alignItems: "center" }}>
          <FadeUp className="flex-1" style={{ minWidth: 280 }}>
            <p
              style={{
                fontSize: "0.8125rem",
                fontWeight: 700,
                color: "#4ade80",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                marginBottom: 14,
              }}
            >
              IoT Network
            </p>
            <h2
              style={{
                fontSize: "clamp(1.625rem, 3.5vw, 2.375rem)",
                fontWeight: 800,
                color: "#fff",
                lineHeight: 1.2,
                marginBottom: 18,
              }}
            >
              Giám sát thiết bị
              <br />
              theo thời gian thực
            </h2>
            <p style={{ fontSize: "0.9375rem", color: "#64748b", lineHeight: 1.7, marginBottom: 28 }}>
              Mỗi sân thể thao được gắn cảm biến IoT. Hệ thống liên tục theo dõi tình trạng pin, cường độ tín hiệu, và
              kết nối - cảnh báo ngay khi có sự cố.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                "Phát hiện chuyển động tự động bật phiên chơi",
                "Dashboard trực quan với status từng thiết bị",
                "Tự động restart khi firmware lỗi",
              ].map((item) => (
                <div key={item} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <div
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: 5,
                      background: "rgba(74,222,128,0.2)",
                      border: "1px solid rgba(74,222,128,0.3)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      marginTop: 1,
                    }}
                  >
                    <Check size={11} color="#4ade80" />
                  </div>
                  <span style={{ fontSize: "0.875rem", color: "#94a3b8" }}>{item}</span>
                </div>
              ))}
            </div>
          </FadeUp>

          <FadeUp delay={0.2} style={{ flex: 1, minWidth: 280 }}>
            <div
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 16,
                padding: 20,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <p style={{ fontSize: "0.875rem", fontWeight: 700, color: "#e2e8f0" }}>IoT Devices</p>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <motion.span
                    style={{ width: 7, height: 7, borderRadius: "50%", background: "#4ade80", display: "inline-block" }}
                    animate={{ opacity: [1, 0.4, 1] }}
                    transition={{ duration: 1.2, repeat: Infinity }}
                  />
                  <span style={{ fontSize: "0.6875rem", color: "#4ade80", fontWeight: 600 }}>Live</span>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
                {IOT_DEVICES.map((dev, i) => (
                  <LiveDeviceCard key={dev.id} dev={dev} delay={i * 0.15} />
                ))}
              </div>

              <div style={{ padding: "12px 0 0", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                <p style={{ fontSize: "0.6875rem", color: "#475569", marginBottom: 8 }}>Chất lượng tín hiệu</p>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 36 }}>
                  {[65, 72, 68, 80, 75, 88, 84, 91, 78, 85, 90, 87].map((v, i) => (
                    <motion.div
                      key={i}
                      initial={{ height: 0 }}
                      animate={{ height: `${v}%` }}
                      transition={{ delay: 0.5 + i * 0.05, duration: 0.4 }}
                      style={{ flex: 1, background: `rgba(96,165,250,${0.4 + (v / 100) * 0.6})`, borderRadius: "2px 2px 0 0" }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      <section style={{ padding: "80px 24px" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <FadeUp>
            <div style={{ textAlign: "center", marginBottom: 56 }}>
              <p
                style={{
                  fontSize: "0.8125rem",
                  fontWeight: 700,
                  color: "#60a5fa",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  marginBottom: 12,
                }}
              >
                Cách hoạt động
              </p>
              <h2 style={{ fontSize: "clamp(1.75rem, 4vw, 2.5rem)", fontWeight: 800, color: "#fff", lineHeight: 1.2 }}>
                Triển khai trong 3 bước đơn giản
              </h2>
            </div>
          </FadeUp>

          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {steps.map((step, i) => (
              <FadeUp key={step.n} delay={i * 0.15}>
                <div style={{ display: "flex", gap: 24, paddingBottom: i < steps.length - 1 ? 40 : 0, position: "relative" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 13,
                        background: "linear-gradient(135deg, rgba(37,99,235,0.3), rgba(99,102,241,0.2))",
                        border: "1px solid rgba(96,165,250,0.4)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#60a5fa",
                        fontSize: "1.125rem",
                        fontWeight: 900,
                        boxShadow: "0 0 20px rgba(37,99,235,0.2)",
                        flexShrink: 0,
                      }}
                    >
                      {step.n}
                    </motion.div>
                    {i < steps.length - 1 && (
                      <div
                        style={{
                          width: 1,
                          flex: 1,
                          background: "linear-gradient(to bottom, rgba(96,165,250,0.3), transparent)",
                          marginTop: 8,
                        }}
                      />
                    )}
                  </div>
                  <div style={{ paddingTop: 10, paddingBottom: 4 }}>
                    <h3 style={{ fontSize: "1.125rem", fontWeight: 700, color: "#f1f5f9", marginBottom: 8 }}>{step.title}</h3>
                    <p style={{ fontSize: "0.9375rem", color: "#64748b", lineHeight: 1.65 }}>{step.desc}</p>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      <section
        style={{
          padding: "80px 24px",
          background: "rgba(255,255,255,0.015)",
          borderTop: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <FadeUp>
            <div style={{ textAlign: "center", marginBottom: 48 }}>
              <p
                style={{
                  fontSize: "0.8125rem",
                  fontWeight: 700,
                  color: "#fbbf24",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  marginBottom: 12,
                }}
              >
                Khách hàng nói gì
              </p>
              <h2 style={{ fontSize: "clamp(1.75rem, 4vw, 2.5rem)", fontWeight: 800, color: "#fff" }}>
                Được tin dùng bởi hàng trăm trung tâm thể thao
              </h2>
            </div>
          </FadeUp>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                name: "Anh Minh",
                role: "Chủ trung tâm thể thao HN",
                text: "Từ khi dùng HubSport Manager, tôi không còn phải lo lắng về việc đếm giờ thủ công. Cảm biến tự động ghi nhận, doanh thu tính toán chính xác tuyệt vời.",
                stars: 5,
              },
              {
                name: "Anh Tuấn",
                role: "Quản lý Pool Center SG",
                text: "Dashboard rất trực quan. Tôi có thể theo dõi tất cả 12 bàn từ điện thoại. Thiết bị IoT bền, ổn định, đã dùng hơn 1 năm không có vấn đề gì.",
                stars: 5,
              },
              {
                name: "Chị Lan",
                role: "Chủ quán Best Shot DNC",
                text: "Hỗ trợ kỹ thuật rất nhanh. Báo cáo doanh thu chi tiết giúp tôi biết bàn nào đang hoạt động tốt, giờ nào đông khách nhất.",
                stars: 5,
              },
            ].map((t, i) => (
              <FadeUp key={t.name} delay={i * 0.12}>
                <TiltCard>
                  <div
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: 14,
                      padding: 24,
                      height: "100%",
                    }}
                  >
                    <div style={{ display: "flex", gap: 2, marginBottom: 14 }}>
                      {[...Array(t.stars)].map((_, j) => (
                        <Star key={j} size={14} fill="#fbbf24" color="#fbbf24" />
                      ))}
                    </div>
                    <p style={{ fontSize: "0.9375rem", color: "#94a3b8", lineHeight: 1.7, marginBottom: 18 }}>
                      "{t.text}"
                    </p>
                    <div>
                      <p style={{ fontSize: "0.875rem", fontWeight: 700, color: "#e2e8f0" }}>{t.name}</p>
                      <p style={{ fontSize: "0.75rem", color: "#475569", marginTop: 2 }}>{t.role}</p>
                    </div>
                  </div>
                </TiltCard>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: "80px 24px" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <FadeUp>
            <motion.div
              style={{
                borderRadius: 20,
                padding: "60px 48px",
                textAlign: "center",
                position: "relative",
                overflow: "hidden",
                background: "linear-gradient(135deg, #1e3a8a, #1d4ed8 50%, #2563eb)",
                border: "1px solid rgba(96,165,250,0.3)",
              }}
            >
              <motion.div
                style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
                animate={{
                  background: [
                    "radial-gradient(ellipse at 30% 50%, rgba(255,255,255,0.1) 0%, transparent 60%)",
                    "radial-gradient(ellipse at 70% 50%, rgba(255,255,255,0.1) 0%, transparent 60%)",
                    "radial-gradient(ellipse at 30% 50%, rgba(255,255,255,0.1) 0%, transparent 60%)",
                  ],
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />

              <div style={{ position: "relative" }}>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 7,
                    padding: "5px 14px",
                    borderRadius: 20,
                    background: "rgba(255,255,255,0.15)",
                    marginBottom: 20,
                  }}
                >
                  <Globe size={13} color="#bfdbfe" />
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#bfdbfe" }}>
                    Triển khai ngay hôm nay
                  </span>
                </div>
                <h2
                  style={{
                    fontSize: "clamp(1.625rem, 4vw, 2.5rem)",
                    fontWeight: 900,
                    color: "#fff",
                    lineHeight: 1.2,
                    marginBottom: 16,
                  }}
                >
                  Nâng cấp trung tâm thể thao của bạn
                  <br />
                  lên kỷ nguyên IoT
                </h2>
                <p style={{ fontSize: "1rem", color: "#bfdbfe", maxWidth: 480, margin: "0 auto 32px", lineHeight: 1.6 }}>
                  Triển khai nhanh chóng. Không cần cấu hình phức tạp. Hỗ trợ cài đặt tận nơi.
                </p>
                <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                  <motion.button
                    whileHover={{ scale: 1.05, background: "#fff", color: "#1d4ed8" }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => navigate("/login")}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "13px 30px",
                      background: "#fff",
                      border: "none",
                      borderRadius: 10,
                      color: "#1d4ed8",
                      fontSize: "0.9375rem",
                      fontWeight: 800,
                      cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                  >
                    Bắt đầu ngay <ArrowRight size={17} />
                  </motion.button>
                  <button
                    type="button"
                    onClick={() => navigate("/contact")}
                    style={{
                      padding: "13px 26px",
                      background: "rgba(255,255,255,0.15)",
                      border: "1px solid rgba(255,255,255,0.25)",
                      borderRadius: 10,
                      color: "#fff",
                      fontSize: "0.9375rem",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Liên hệ tư vấn
                  </button>
                </div>
              </div>
            </motion.div>
          </FadeUp>
        </div>
      </section>

      <footer style={{ padding: "40px 24px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div
          style={{
            maxWidth: 1100,
            margin: "0 auto",
            display: "flex",
            flexWrap: "wrap",
            gap: 24,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 7,
                background: "#2563eb",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CircleDot size={15} color="#fff" />
            </div>
            <span style={{ fontWeight: 700, color: "#e2e8f0" }}>HubSport Manager</span>
          </div>
          <p style={{ fontSize: "0.8125rem", color: "#475569" }}>
            Copyright 2026 HubSport Manager. He thong quan ly trung tam the thao da mon.
          </p>
          <div style={{ display: "flex", gap: 20 }}>
            {["Điều khoản", "Bảo mật", "Hỗ trợ"].map((l) => (
              <a
                key={l}
                href="#"
                style={{ fontSize: "0.8125rem", color: "#475569", textDecoration: "none", transition: "color 0.15s" }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = "#e2e8f0";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = "#475569";
                }}
              >
                {l}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

