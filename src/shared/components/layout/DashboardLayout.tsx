import { useState, type ReactNode } from "react";
import { Bars3Icon } from "@heroicons/react/24/outline";
import Sidebar from "./Sidebar";
import { decodeToken, getRoleFromPayload } from "../../utils/jwt";
import ChangePasswordModal from "../../../features/auth/components/ChangePasswordModal";
import UpdateProfileModal from "../../../features/user/components/UpdateProfileModal";

interface DashboardLayoutProps {
  children: ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isUpdateProfileModalOpen, setIsUpdateProfileModalOpen] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);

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

  return (
    <div className="min-h-screen flex" style={{ background: "#f1f5f9", fontFamily: "'Inter', sans-serif" }}>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 md:ml-[228px]">
        <header
          className="flex items-center px-4 sm:px-6 gap-4 sticky top-0 z-10"
          style={{ height: 60, background: "#fff", borderBottom: "1px solid #e2e8f0" }}
        >
          <button
            className="md:hidden text-slate-500 hover:text-slate-700 transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Bars3Icon className="w-5 h-5" />
          </button>

          <div className="flex-1">
            <p style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Quản lý quán bida, gói dịch vụ và AI insights</p>
          </div>

          {user && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsUpdateProfileModalOpen(true)}
                className="hidden sm:inline-flex"
                style={{
                  borderRadius: 8,
                  border: "1px solid #e2e8f0",
                  background: "#f8fafc",
                  color: "#334155",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  padding: "6px 10px",
                }}
              >
                Thông tin cá nhân
              </button>

              <button
                onClick={() => setIsChangePasswordModalOpen(true)}
                className="hidden sm:inline-flex"
                style={{
                  borderRadius: 8,
                  border: "1px solid #e2e8f0",
                  background: "#f8fafc",
                  color: "#334155",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  padding: "6px 10px",
                }}
              >
                Đổi mật khẩu
              </button>

              <div
                className="flex items-center gap-2 pl-2 pr-3 py-1.5"
                style={{ borderRadius: 8, background: "#f8fafc", border: "1px solid #e2e8f0" }}
              >
                <div
                  className="flex items-center justify-center rounded-full bg-blue-600 text-white font-bold"
                  style={{ width: 26, height: 26, fontSize: "0.6875rem" }}
                >
                  {(user.email || user.username || role || "A")[0].toUpperCase()}
                </div>
                <span className="text-sm font-semibold text-slate-900 hidden sm:inline">{role}</span>
              </div>
            </div>
          )}
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-auto">{children}</main>
      </div>

      <ChangePasswordModal isOpen={isChangePasswordModalOpen} onClose={() => setIsChangePasswordModalOpen(false)} />
      <UpdateProfileModal isOpen={isUpdateProfileModalOpen} onClose={() => setIsUpdateProfileModalOpen(false)} />
    </div>
  );
};

export default DashboardLayout;
