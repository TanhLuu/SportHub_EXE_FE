import { notifyError } from "../../../shared/utils/notify";
import { useState, useEffect } from "react";
import { userApi } from "../api/userApi";
import { XMarkIcon, PencilIcon } from "@heroicons/react/24/outline";
import type { MyProfile } from "../types/user";
import { decodeToken } from "../../../shared/utils/jwt";

interface UpdateProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UpdateProfileModal({ isOpen, onClose }: UpdateProfileModalProps) {
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const token = localStorage.getItem("accessToken");
  const role = token ? decodeToken(token)?.role : null;
  const canEditProfile = role !== "Admin";

  useEffect(() => {
    if (isOpen) {
      fetchProfile();
      setIsEditMode(false);
    }
  }, [isOpen]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await userApi.getMyProfile();
      setProfile(data);
      setEmail(data.email);
      setFullName(data.fullName);
    } catch (error) {
      notifyError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!canEditProfile) return;
    if (!email && !fullName) {
      return;
    }

    try {
      setLoading(true);
      await userApi.updateProfile({
        email: email || undefined,
        fullName: fullName || undefined,
      });
      await fetchProfile();
      setIsEditMode(false);
      // Reload page to update user info in token
      window.location.reload();
    } catch (error) {
      notifyError(error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl w-full max-w-md p-8 relative border border-gray-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg p-2 transition-all"
        >
          <XMarkIcon className="h-6 w-6" />
        </button>

        {/* Header */}
        <div className="mb-6">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {isEditMode ? "Cập nhật thông tin" : "Thông tin cá nhân"}
          </h2>
        </div>

        {/* Loading State */}
        {loading && !profile && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-600"></div>
            <p className="mt-4 text-gray-600">Đang tải...</p>
          </div>
        )}

        {/* View Mode */}
        {!isEditMode && profile && !loading && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-100">
              <label className="block text-sm font-semibold text-gray-600 mb-1">Email</label>
              <p className="text-lg font-medium text-gray-900">{profile.email}</p>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-100">
              <label className="block text-sm font-semibold text-gray-600 mb-1">Họ tên</label>
              <p className="text-lg font-medium text-gray-900">{profile.fullName}</p>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-100">
              <label className="block text-sm font-semibold text-gray-600 mb-1">Vai trò</label>
              <p className="text-lg font-medium text-gray-900">{profile.role}</p>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-100">
              <label className="block text-sm font-semibold text-gray-600 mb-1">Trạng thái</label>
              <p className="text-lg font-medium text-gray-900">
                {profile.isActive ? (
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-green-700 font-semibold">
                    ✓ Đang hoạt động
                  </span>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-red-100 text-red-700 font-semibold">
                    ✗ Không hoạt động
                  </span>
                )}
              </p>
            </div>

            {/* Edit Button */}
            {canEditProfile ? (
              <div className="pt-4">
                <button
                  onClick={() => setIsEditMode(true)}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 font-semibold"
                >
                  <PencilIcon className="h-5 w-5" />
                  <span>Sửa đổi thông tin</span>
                </button>
              </div>
            ) : (
              <div className="pt-4">
                <div className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-600 text-center">
                  Tài khoản Admin không thể cập nhật thông tin hồ sơ.
                </div>
              </div>
            )}
          </div>
        )}

        {/* Edit Mode */}
        {isEditMode && profile && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="Nhập email"
              />
            </div>

            <div>
              <label htmlFor="fullName" className="block text-sm font-semibold text-gray-700 mb-2">
                Họ tên
              </label>
              <input
                type="text"
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="Nhập họ tên"
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  setIsEditMode(false);
                  setEmail(profile.email);
                  setFullName(profile.fullName);
                }}
                className="px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all font-medium border-2 border-gray-200"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed font-medium transform hover:scale-105 active:scale-95"
              >
                {loading ? "Đang cập nhật..." : "Cập nhật"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

