import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../../features/auth/hooks/useAuth";
import { decodeToken, getRoleFromPayload, type AppRole } from "../../utils/jwt";
import {
  HomeIcon,
  TableCellsIcon,
  ClockIcon,
  CpuChipIcon,
  BanknotesIcon,
  SparklesIcon,
  StarIcon,
  BuildingOfficeIcon,
  BuildingStorefrontIcon,
  UserGroupIcon,
  Cog6ToothIcon,
  ClipboardDocumentCheckIcon,
  ArrowsRightLeftIcon,
  PowerIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

interface NavItem {
  to: string;
  label: string;
  Icon: React.ElementType;
  roles: AppRole[];
}

const navItems: NavItem[] = [
  // Manager + Staff — vận hành quán
  { to: "/dashboard", label: "Bảng điều khiển", Icon: HomeIcon, roles: ["Manager", "Staff"] },
  { to: "/tables-management", label: "Quản lý bàn/sân", Icon: TableCellsIcon, roles: ["Manager", "Staff"] },
  { to: "/sessions-history", label: "Lịch sử phiên", Icon: ClockIcon, roles: ["Manager", "Staff"] },
  { to: "/iot-devices", label: "Thiết bị IoT", Icon: CpuChipIcon, roles: ["Manager", "Staff"] },
  { to: "/revenue-management", label: "Doanh thu", Icon: BanknotesIcon, roles: ["Manager", "Staff"] },
  { to: "/shifts", label: "Ca làm việc", Icon: ArrowsRightLeftIcon, roles: ["Staff"] },
  { to: "/shifts", label: "Quản lý ca", Icon: ArrowsRightLeftIcon, roles: ["Manager"] },

  // Manager — kinh doanh quán
  { to: "/ai-insights", label: "AI Insights", Icon: SparklesIcon, roles: ["Manager"] },
  { to: "/subscriptions", label: "Gói dịch vụ", Icon: StarIcon, roles: ["Manager"] },
  { to: "/venue-profile", label: "Thông tin quán", Icon: BuildingOfficeIcon, roles: ["Manager"] },

  // SuperAdmin — quản trị hệ thống
  { to: "/users-management", label: "Quản lý người dùng", Icon: UserGroupIcon, roles: ["SuperAdmin", "Manager"] },
  { to: "/admin/venues", label: "Quản lý quán", Icon: BuildingStorefrontIcon, roles: ["SuperAdmin"] },
  { to: "/admin/ai-settings", label: "Cấu hình AI", Icon: Cog6ToothIcon, roles: ["SuperAdmin"] },
  { to: "/admin/subscriptions", label: "Quản lý gói dịch vụ", Icon: ClipboardDocumentCheckIcon, roles: ["SuperAdmin"] },
];

const SECTIONS: Record<AppRole, { label: string; items: NavItem[] }[]> = {
  SuperAdmin: [
    { label: "Tổng quan", items: navItems.filter((i) => i.to === "/dashboard") },
    { label: "Quản trị hệ thống", items: navItems.filter((i) => ["/admin/venues", "/users-management", "/admin/ai-settings", "/admin/subscriptions"].includes(i.to)) },
  ],
  Manager: [
    { label: "Tổng quan", items: navItems.filter((i) => i.to === "/dashboard") },
    { label: "Quản lý vận hành", items: navItems.filter((i) => ["/tables-management", "/sessions-history", "/iot-devices", "/revenue-management"].includes(i.to)) },
    { label: "Quản lý ca", items: navItems.filter((i) => i.to === "/shifts" && i.roles.includes("Manager")) },
    { label: "Quản lý quán", items: navItems.filter((i) => ["/ai-insights", "/subscriptions", "/venue-profile", "/users-management"].includes(i.to)) },
  ],
  Staff: [
    { label: "Tổng quan", items: navItems.filter((i) => i.to === "/dashboard") },
    { label: "Quản lý vận hành", items: navItems.filter((i) => ["/tables-management", "/sessions-history", "/iot-devices", "/revenue-management"].includes(i.to)) },
    { label: "Ca làm việc", items: navItems.filter((i) => i.to === "/shifts" && i.roles.includes("Staff")) },
  ],
  Customer: [],
  Unknown: [],
};

const ROLE_BADGE: Record<AppRole, { bg: string; text: string }> = {
  SuperAdmin: { bg: "#fef2f2", text: "#dc2626" },
  Manager: { bg: "#faf5ff", text: "#7c3aed" },
  Staff: { bg: "#eff6ff", text: "#1d4ed8" },
  Customer: { bg: "#f0fdf4", text: "#16a34a" },
  Unknown: { bg: "#f1f5f9", text: "#64748b" },
};

const ROLE_LABEL: Record<AppRole, string> = {
  SuperAdmin: "SuperAdmin",
  Manager: "Quản lý",
  Staff: "Nhân viên",
  Customer: "Khách hàng",
  Unknown: "—",
};

const Sidebar = ({ isOpen = false, onClose = () => {} }: SidebarProps) => {
  const location = useLocation();
  const { logout } = useAuth();

  const token = localStorage.getItem("accessToken");
  const user = (() => {
    if (!token) return null;
    try {
      return decodeToken(token);
    } catch {
      return null;
    }
  })();

  const role = getRoleFromPayload(user);
  const sections = SECTIONS[role] || [];

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-20 md:hidden"
          style={{ background: "rgba(15,23,42,0.4)" }}
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-screen z-30 flex flex-col transition-transform duration-200 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
        style={{ width: 248, background: "#fff", borderRight: "1px solid #e2e8f0" }}
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "20px 16px 18px", borderBottom: "1px solid #f1f5f9" }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: "linear-gradient(135deg,#2563eb,#1d4ed8)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px rgba(37,99,235,0.28)", flexShrink: 0 }}>
            <TableCellsIcon className="w-5 h-5 text-white" />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontWeight: 800, fontSize: "0.9375rem", color: "#1e293b", lineHeight: 1.2 }}>SportHub Manager</p>
            <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 3 }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: ROLE_BADGE[role]?.text, flexShrink: 0 }} />
              <span style={{ fontSize: "0.6875rem", color: "#94a3b8", fontWeight: 500 }}>{ROLE_LABEL[role]}</span>
            </div>
          </div>
          <button className="md:hidden" style={{ color: "#94a3b8", background: "none", border: "none" }} onClick={onClose}>
            <XMarkIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, overflowY: "auto", padding: "8px 8px" }}>
          {sections.map((section) => {
            const visibleItems = section.items.filter((item) =>
              item.roles.length === 0 || item.roles.includes(role)
            );
            if (visibleItems.length === 0) return null;

            return (
              <div key={section.label} style={{ marginBottom: 4 }}>
                <p style={{ padding: "14px 8px 4px", fontSize: "0.625rem", fontWeight: 700, color: "#cbd5e1", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  {section.label}
                </p>
                {visibleItems.map(({ to, label, Icon }) => {
                  const active = isActive(to);
                  return (
                    <Link
                      key={to}
                      to={to}
                      onClick={onClose}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "9px 10px",
                        marginBottom: 1,
                        borderRadius: 8,
                        textDecoration: "none",
                        fontWeight: active ? 700 : 500,
                        fontSize: "0.875rem",
                        color: active ? "#2563eb" : "#475569",
                        background: active ? "#eff6ff" : "transparent",
                        transition: "all 0.12s",
                      }}
                      onMouseEnter={(e) => {
                        if (!active) {
                          (e.currentTarget as HTMLElement).style.background = "#f8fafc";
                          (e.currentTarget as HTMLElement).style.color = "#1e293b";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!active) {
                          (e.currentTarget as HTMLElement).style.background = "transparent";
                          (e.currentTarget as HTMLElement).style.color = "#475569";
                        }
                      }}
                    >
                      <span
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          background: active ? "#dbeafe" : "#f1f5f9",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          transition: "all 0.12s",
                        }}
                      >
                        <Icon
                          className="w-4 h-4"
                          style={{ color: active ? "#2563eb" : "#94a3b8", transition: "color 0.12s" }}
                        />
                      </span>
                      <span style={{ flex: 1 }}>{label}</span>
                      {active && (
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#2563eb", flexShrink: 0 }} />
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div style={{ borderTop: "1px solid #f1f5f9", padding: "8px 8px 12px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 10px",
              borderRadius: 9,
              background: "#f8fafc",
              border: "1px solid #f1f5f9",
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                background: "linear-gradient(135deg,#2563eb,#1d4ed8)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.8125rem",
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              {(user?.email || user?.username || role || "A")[0].toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: "0.8125rem", fontWeight: 700, color: "#1e293b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {user?.email ? user.email.split("@")[0] : role}
              </p>
              <span
                style={{
                  fontSize: "0.625rem",
                  fontWeight: 600,
                  padding: "1px 6px",
                  borderRadius: 999,
                  background: ROLE_BADGE[role]?.bg,
                  color: ROLE_BADGE[role]?.text,
                }}
              >
                {ROLE_LABEL[role]}
              </span>
            </div>
            <button
              onClick={handleLogout}
              title="Đăng xuất"
              style={{ background: "none", border: "none", cursor: "pointer", color: "#cbd5e1", padding: 4, flexShrink: 0, transition: "color 0.12s" }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.color = "#ef4444")}
              onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.color = "#cbd5e1")}
            >
              <PowerIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
