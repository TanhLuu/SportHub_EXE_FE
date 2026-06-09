import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { UserCircleIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import { decodeToken, getDisplayNameFromPayload, getRoleFromPayload } from "../../utils/jwt";
import { useAuth } from "../../../features/auth/hooks/useAuth";
import ChangePasswordModal from "../../../features/auth/components/ChangePasswordModal";
import UpdateProfileModal from "../../../features/user/components/UpdateProfileModal.tsx";

const navLinks = [
  { to: "/", label: "Trang chủ" },
  { to: "/contact", label: "Liên hệ" },
];

interface HeaderProps {
  onSearch?: (query: string) => void;
}

export default function Header({ onSearch: _onSearch }: HeaderProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
  const [isUpdateProfileModalOpen, setIsUpdateProfileModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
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
  const isAuthenticated = !!token && !!user && role !== "Unknown";

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLoginClick = () => {
    navigate("/login?mode=login");
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
    setIsDropdownOpen(false);
  };

  const isActive = (to: string) => {
    if (to === "/") return location.pathname === "/";
    return location.pathname.startsWith(to);
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50" style={{ fontFamily: "'Inter', sans-serif" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16">
          <Link to="/" className="flex items-center gap-2 flex-shrink-0" style={{ textDecoration: "none" }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span className="text-white font-bold text-sm">B</span>
            </div>
            <span style={{ fontSize: "1.125rem", fontWeight: 800, color: "#111827", letterSpacing: "-0.02em" }}>
              BidaPlatform
            </span>
          </Link>

          <div className="flex items-center gap-1 ml-9 flex-wrap">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                style={{
                  padding: "6px 14px",
                  borderRadius: 8,
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  textDecoration: "none",
                  color: isActive(link.to) ? "#2563eb" : "#4b5563",
                  background: isActive(link.to) ? "#eff6ff" : "transparent",
                  transition: "all 0.15s",
                }}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div style={{ flex: 1 }} />

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                {(role === "SuperAdmin" || role === "Manager" || role === "Staff") && (
                  <Link
                    to="/dashboard"
                    className="hidden sm:flex items-center gap-1.5"
                    style={{
                      padding: "6px 14px",
                      borderRadius: 8,
                      fontSize: "0.8125rem",
                      fontWeight: 600,
                      textDecoration: "none",
                      color: "#4b5563",
                      border: "1px solid #e5e7eb",
                      background: "#f9fafb",
                      transition: "all 0.15s",
                    }}
                  >
                    <UserCircleIcon className="h-4 w-4" />
                    Dashboard
                  </Link>
                )}

                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 14px",
                      borderRadius: 8,
                      fontSize: "0.875rem",
                      fontWeight: 600,
                      color: "#4b5563",
                      border: "1px solid #e5e7eb",
                      background: "#f9fafb",
                      cursor: "pointer",
                      transition: "all 0.15s",
                    }}
                  >
                    <UserCircleIcon className="h-4 w-4" />
                    <span className="hidden lg:inline">{getDisplayNameFromPayload(user)}</span>
                    <ChevronDownIcon className="h-3.5 w-3.5" />
                  </button>

                  {isDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl py-2 border border-gray-200 z-10">
                      <button
                        onClick={() => { setIsUpdateProfileModalOpen(true); setIsDropdownOpen(false); }}
                        className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-blue-50 transition-all font-medium"
                      >
                        Thông tin cá nhân
                      </button>
                      <button
                        onClick={() => { setIsChangePasswordModalOpen(true); setIsDropdownOpen(false); }}
                        className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-blue-50 transition-all font-medium"
                      >
                        Đổi mật khẩu
                      </button>
                      <hr className="my-2 border-gray-200" />
                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 transition-all font-medium"
                      >
                        Đăng xuất
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <button
                onClick={handleLoginClick}
                className="hidden sm:flex"
                style={{
                  background: "#2563eb",
                  color: "#fff",
                  borderRadius: 8,
                  padding: "8px 16px",
                  fontSize: "0.875rem",
                  fontWeight: 700,
                  border: "none",
                  cursor: "pointer",
                }}
              >
                Đăng nhập
              </button>
            )}
          </div>
        </div>
      </div>

      <ChangePasswordModal isOpen={isChangePasswordModalOpen} onClose={() => setIsChangePasswordModalOpen(false)} />
      <UpdateProfileModal isOpen={isUpdateProfileModalOpen} onClose={() => setIsUpdateProfileModalOpen(false)} />
    </header>
  );
}
