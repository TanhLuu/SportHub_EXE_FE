import { useEffect, useState } from "react";
import { userApi } from "../api/userApi";
import type { User } from "../types/user";
import { formatDateTime } from "../../../shared/utils/format";
import CreateUserModal from "../components/CreateUserModal";
import DashboardLayout from "../../../shared/components/layout/DashboardLayout";
import { decodeToken, getRoleFromPayload } from "../../../shared/utils/jwt";
import {
  UserCircleIcon,
  EnvelopeIcon,
  IdentificationIcon,
  BuildingStorefrontIcon,
  CheckCircleIcon,
  XCircleIcon,
  XMarkIcon,
  EyeIcon,
} from "@heroicons/react/24/outline";
import { notifyError } from "../../../shared/utils/notify";

export default function UsersManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [filter, setFilter] = useState<"All" | "Manager" | "Staff">("All");

  const token = localStorage.getItem("accessToken");
  const user = token ? decodeToken(token) : null;
  const role = getRoleFromPayload(user);
  const canCreateStaff = role === "Manager";
  const canCreateManager = role === "SuperAdmin";
  const canToggleUsers = role === "SuperAdmin" || role === "Manager";

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await userApi.getAllUsers();
      setUsers(data);
    } catch (error) {
      notifyError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (userId: string, isActive: boolean) => {
    if (!canToggleUsers) return;
    if (!confirm(`Bạn có chắc muốn ${isActive ? "kích hoạt" : "vô hiệu hóa"} người dùng này?`)) return;

    try {
      await userApi.toggleActive(userId, isActive);
      await fetchUsers();
    } catch (error) {
      notifyError(error);
    }
  };

  const handleCreateSuccess = () => {
    setIsCreateModalOpen(false);
    fetchUsers();
  };

  const filteredUsers = users.filter((u) => {
    if (filter === "All") return true;
    return u.role === filter;
  });

  const counts = {
    All: users.length,
    Manager: users.filter((u) => u.role === "Manager").length,
    Staff: users.filter((u) => u.role === "Staff").length,
  };

  const getRoleColor = (r: string) => {
    if (r === "SuperAdmin") return { bg: "#fef2f2", text: "#dc2626" };
    if (r === "Manager") return { bg: "#faf5ff", text: "#7c3aed" };
    if (r === "Staff") return { bg: "#eff6ff", text: "#1d4ed8" };
    return { bg: "#f0fdf4", text: "#16a34a" };
  };

  const getRoleLabel = (r: string) => {
    if (r === "SuperAdmin") return "SuperAdmin";
    if (r === "Manager") return "Quản lý";
    if (r === "Staff") return "Nhân viên";
    return r;
  };

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Quản lý người dùng</h1>
            <p className="text-gray-600 mt-1">
              {role === "SuperAdmin" ? "Danh sách tất cả người dùng trong hệ thống" : "Danh sách người dùng trong quán của bạn"}
            </p>
          </div>
          {canCreateStaff && (
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-4 py-2 text-white rounded-lg hover:opacity-90 transition-all"
              style={{ background: "#2563eb" }}
            >
              + Tạo Staff
            </button>
          )}
          {canCreateManager && (
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-4 py-2 text-white rounded-lg hover:opacity-90 transition-all"
              style={{ background: "#7c3aed" }}
            >
              + Tạo Manager
            </button>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6">
          {(["All", "Manager", "Staff"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-4 py-2 rounded-xl text-sm font-semibold transition-all"
              style={{
                background: filter === f ? "#2563eb" : "#f1f5f9",
                color: filter === f ? "#fff" : "#64748b",
              }}
            >
              {f === "All" ? `Tất cả (${counts[f]})` :
               f === "Manager" ? `Quản lý (${counts[f]})` :
               `Nhân viên (${counts[f]})`}
            </button>
          ))}
        </div>

        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: "#2563eb" }}></div>
          </div>
        )}

        {!loading && (
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Người dùng</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vai trò</th>
                    {role === "SuperAdmin" && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quán</th>
                    )}
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày tạo</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredUsers.map((u) => {
                    const roleStyle = getRoleColor(u.role);
                    return (
                      <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                              style={{ background: "linear-gradient(135deg,#2563eb,#1d4ed8)" }}
                            >
                              {u.fullName?.[0]?.toUpperCase() || "?"}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{u.fullName}</p>
                              <p className="text-xs text-gray-500">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className="px-2.5 py-1 text-xs font-semibold rounded-full"
                            style={{ background: roleStyle.bg, color: roleStyle.text }}
                          >
                            {getRoleLabel(u.role)}
                          </span>
                        </td>
                        {role === "SuperAdmin" && (
                          <td className="px-6 py-4 whitespace-nowrap">
                            {u.venueName ? (
                              <div className="flex items-center gap-1.5 text-sm text-gray-700">
                                <BuildingStorefrontIcon className="w-4 h-4 text-gray-400" />
                                {u.venueName}
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400">—</span>
                            )}
                          </td>
                        )}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className="px-2.5 py-1 text-xs font-semibold rounded-full"
                            style={{
                              background: u.isActive ? "#dcfce7" : "#fee2e2",
                              color: u.isActive ? "#16a34a" : "#dc2626",
                            }}
                          >
                            {u.isActive ? "Hoạt động" : "Vô hiệu hóa"}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDateTime(u.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setSelectedUser(u)}
                              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                              title="Xem chi tiết"
                            >
                              <EyeIcon className="w-4 h-4 text-gray-500" />
                            </button>
                            {canToggleUsers && (
                              ((role === "Manager" && u.role === "Staff") ||
                                (role === "SuperAdmin" && u.role !== "SuperAdmin")) && (
                                <button
                                  onClick={() => handleToggleActive(u.id, !u.isActive)}
                                  className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                                  style={{
                                    background: u.isActive ? "#fee2e2" : "#dcfce7",
                                    color: u.isActive ? "#dc2626" : "#16a34a",
                                  }}
                                >
                                  {u.isActive ? "Vô hiệu hóa" : "Kích hoạt"}
                                </button>
                              )
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredUsers.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500">Không có người dùng nào</p>
              </div>
            )}
          </div>
        )}

        <CreateUserModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSuccess={handleCreateSuccess}
        />

        {/* User Detail Modal */}
        {selectedUser && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(15,23,42,0.5)" }}
            onClick={() => setSelectedUser(null)}
          >
            <div
              className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                    style={{ background: "linear-gradient(135deg,#2563eb,#1d4ed8)" }}
                  >
                    {selectedUser.fullName?.[0]?.toUpperCase() || "?"}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">{selectedUser.fullName}</h2>
                    <span
                      className="px-2 py-0.5 text-xs font-semibold rounded-full"
                      style={{
                        background: getRoleColor(selectedUser.role).bg,
                        color: getRoleColor(selectedUser.role).text,
                      }}
                    >
                      {getRoleLabel(selectedUser.role)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                {/* Email */}
                <div className="flex items-start gap-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ background: "#eff6ff" }}
                  >
                    <EnvelopeIcon className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Email</p>
                    <p className="text-sm font-medium text-gray-900 mt-0.5">{selectedUser.email}</p>
                  </div>
                </div>

                {/* Role */}
                <div className="flex items-start gap-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ background: "#faf5ff" }}
                  >
                    <IdentificationIcon className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Vai trò</p>
                    <p className="text-sm font-medium text-gray-900 mt-0.5">{getRoleLabel(selectedUser.role)}</p>
                  </div>
                </div>

                {/* Venue */}
                <div className="flex items-start gap-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ background: "#fef3c7" }}
                  >
                    <BuildingStorefrontIcon className="w-4 h-4 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Quán</p>
                    <p className="text-sm font-medium text-gray-900 mt-0.5">
                      {selectedUser.venueName || "Chưa gán quán"}
                    </p>
                  </div>
                </div>

                {/* Status */}
                <div className="flex items-start gap-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ background: selectedUser.isActive ? "#dcfce7" : "#fee2e2" }}
                  >
                    {selectedUser.isActive ? (
                      <CheckCircleIcon className="w-4 h-4 text-green-600" />
                    ) : (
                      <XCircleIcon className="w-4 h-4 text-red-600" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái</p>
                    <p
                      className="text-sm font-semibold mt-0.5"
                      style={{ color: selectedUser.isActive ? "#16a34a" : "#dc2626" }}
                    >
                      {selectedUser.isActive ? "Đang hoạt động" : "Vô hiệu hóa"}
                    </p>
                  </div>
                </div>

                {/* Created At */}
                <div className="flex items-start gap-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ background: "#f1f5f9" }}
                  >
                    <UserCircleIcon className="w-4 h-4 text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày tạo</p>
                    <p className="text-sm font-medium text-gray-900 mt-0.5">
                      {formatDateTime(selectedUser.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                {canToggleUsers && (
                  ((role === "Manager" && selectedUser.role === "Staff") ||
                    (role === "SuperAdmin" && selectedUser.role !== "SuperAdmin")) && (
                    <div className="pt-4 border-t border-gray-100 flex gap-3">
                      <button
                        onClick={() => {
                          handleToggleActive(selectedUser.id, !selectedUser.isActive);
                          setSelectedUser(null);
                        }}
                        className="flex-1 px-4 py-3 rounded-xl text-sm font-bold text-white transition-all"
                        style={{
                          background: selectedUser.isActive ? "#dc2626" : "#16a34a",
                        }}
                      >
                        {selectedUser.isActive ? "Vô hiệu hóa" : "Kích hoạt"}
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
