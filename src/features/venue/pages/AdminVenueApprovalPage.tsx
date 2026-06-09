import { useState, useEffect } from "react";
import { BuildingStorefrontIcon, CheckCircleIcon, XCircleIcon, ArrowPathIcon, ExclamationTriangleIcon, EyeIcon, ClockIcon } from "@heroicons/react/24/outline";
import { DashboardLayout } from "../../../shared/components";
import { venueApi } from "../api/venueApi";
import type { VenueResponse } from "../types/venue.types";

type VenueFilter = "All" | "Pending" | "Approved" | "Rejected";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("vi-VN", { day: "2-digit", month: "short", year: "numeric" });
}

function getStatusBadge(status: string) {
  switch (status) {
    case "Approved":
      return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">Đã duyệt</span>;
    case "Pending":
      return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-700">Chờ duyệt</span>;
    case "Rejected":
      return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">Từ chối</span>;
    default:
      return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">{status}</span>;
  }
}

export default function AdminVenueApprovalPage() {
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [venues, setVenues] = useState<VenueResponse[]>([]);
  const [filter, setFilter] = useState<VenueFilter>("All");
  const [detailVenue, setDetailVenue] = useState<VenueResponse | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await venueApi.getAll();
      setVenues(Array.isArray(data) ? data : []);
    } catch (err: any) {
      if (err?.response?.status === 401) {
        setError("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      } else {
        setError("Không thể tải danh sách quán.");
      }
      setVenues([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleApprove = async (venueId: string) => {
    setProcessing(venueId);
    setError(null);
    setSuccess(null);
    try {
      await venueApi.approve(venueId);
      setSuccess("Đã phê duyệt quán thành công!");
      await load();
      if (detailVenue?.id === venueId) {
        const updated = await venueApi.getDetail(venueId);
        setDetailVenue(updated);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || "Phê duyệt thất bại.");
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (venueId: string) => {
    setProcessing(venueId);
    setError(null);
    setSuccess(null);
    try {
      await venueApi.reject(venueId);
      setSuccess("Đã từ chối quán!");
      await load();
      if (detailVenue?.id === venueId) {
        const updated = await venueApi.getDetail(venueId);
        setDetailVenue(updated);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || "Từ chối thất bại.");
    } finally {
      setProcessing(null);
    }
  };

  const handleToggleActive = async (venueId: string, currentActive: boolean) => {
    setProcessing(venueId);
    setError(null);
    setSuccess(null);
    try {
      await venueApi.toggleActive(venueId, !currentActive);
      setSuccess(`Đã ${currentActive ? "vô hiệu hóa" : "kích hoạt"} quán!`);
      await load();
      if (detailVenue?.id === venueId) {
        const updated = await venueApi.getDetail(venueId);
        setDetailVenue(updated);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || "Thao tác thất bại.");
    } finally {
      setProcessing(null);
    }
  };

  const handleViewDetail = async (venueId: string) => {
    setError(null);
    try {
      const data = await venueApi.getDetail(venueId);
      setDetailVenue(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Không thể tải chi tiết quán.");
    }
  };

  const filtered = venues.filter((venue) => {
    if (filter === "All") return true;
    return venue.status === filter;
  });

  const counts = {
    All: venues.length,
    Pending: venues.filter((venue) => venue.status === "Pending").length,
    Approved: venues.filter((venue) => venue.status === "Approved").length,
    Rejected: venues.filter((venue) => venue.status === "Rejected").length,
  };

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BuildingStorefrontIcon className="w-7 h-7 text-indigo-600" />
            Quản Lý Quán
          </h1>
          <p className="text-sm text-slate-500 mt-1">Xem danh sách, phê duyệt và quản lý trạng thái các quán bida.</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <ExclamationTriangleIcon className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
            <CheckCircleIcon className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-green-700">{success}</p>
          </div>
        )}

        <div className="flex gap-2 flex-wrap">
          {(["All", "Pending", "Approved", "Rejected"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-4 py-2 rounded-xl text-sm font-semibold transition-all"
              style={{
                background: filter === f ? "#2563eb" : f === "Pending" ? "#fef3c7" : "#f1f5f9",
                color: filter === f ? "#fff" : f === "Pending" ? "#92400e" : "#64748b",
              }}
            >
              {f === "All" ? `Tất cả (${counts[f]})` :
               f === "Pending" ? `Chờ duyệt (${counts[f]})` :
               f === "Approved" ? `Đã duyệt (${counts[f]})` : `Từ chối (${counts[f]})`}
            </button>
          ))}
          <button
            onClick={load}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all ml-auto"
          >
            <ArrowPathIcon className="w-4 h-4 inline" />
          </button>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-16">
            <ArrowPathIcon className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        )}

        {!loading && (
          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                <BuildingStorefrontIcon className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500">Không có quán nào.</p>
              </div>
            ) : (
              filtered.map((venue) => (
                <div key={venue.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 flex-wrap mb-2">
                        <h3 className="text-base font-bold text-slate-800">{venue.name}</h3>
                        {getStatusBadge(venue.status)}
                        {venue.status === "Approved" && (
                          <span
                            className="text-xs font-bold px-2.5 py-1 rounded-full"
                            style={{
                              background: venue.isActive ? "#dcfce7" : "#f1f5f9",
                              color: venue.isActive ? "#166534" : "#64748b",
                            }}
                          >
                            {venue.isActive ? "Đang hoạt động" : "Vô hiệu hóa"}
                          </span>
                        )}
                        {venue.subscription && (
                          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
                            {venue.subscription.plan}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-500">{venue.address}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {venue.phone} · {venue.ownerName}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        Ngày tạo: {formatDate(venue.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2 min-w-[140px]">
                      <button
                        onClick={() => handleViewDetail(venue.id)}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all"
                      >
                        <EyeIcon className="w-4 h-4" />
                        Chi tiết
                      </button>

                      {venue.status === "Pending" && (
                        <>
                          <button
                            onClick={() => handleApprove(venue.id)}
                            disabled={processing === venue.id}
                            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white transition-all disabled:opacity-50"
                            style={{ background: "#10b981" }}
                          >
                            {processing === venue.id ? (
                              <ArrowPathIcon className="w-4 h-4 animate-spin" />
                            ) : (
                              <CheckCircleIcon className="w-4 h-4" />
                            )}
                            Phê duyệt
                          </button>
                          <button
                            onClick={() => handleReject(venue.id)}
                            disabled={processing === venue.id}
                            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white transition-all disabled:opacity-50"
                            style={{ background: "#ef4444" }}
                          >
                            <XCircleIcon className="w-4 h-4" />
                            Từ chối
                          </button>
                        </>
                      )}

                      {venue.status === "Approved" && (
                        <button
                          onClick={() => handleToggleActive(venue.id, venue.isActive)}
                          disabled={processing === venue.id}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white transition-all disabled:opacity-50"
                          style={{ background: venue.isActive ? "#ef4444" : "#10b981" }}
                        >
                          {processing === venue.id ? (
                            <ArrowPathIcon className="w-4 h-4 animate-spin" />
                          ) : venue.isActive ? (
                            <XCircleIcon className="w-4 h-4" />
                          ) : (
                            <CheckCircleIcon className="w-4 h-4" />
                          )}
                          {venue.isActive ? "Vô hiệu hóa" : "Kích hoạt"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {detailVenue && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(15,23,42,0.5)" }}
          onClick={() => setDetailVenue(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BuildingStorefrontIcon className="w-6 h-6 text-indigo-600" />
                <h2 className="text-lg font-bold text-slate-900">Chi tiết quán</h2>
              </div>
              <button
                onClick={() => setDetailVenue(null)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <XCircleIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tên quán</p>
                <p className="text-sm font-bold text-slate-900 mt-1">{detailVenue.name}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Địa chỉ</p>
                <p className="text-sm text-slate-900 mt-1">{detailVenue.address}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Số điện thoại</p>
                  <p className="text-sm text-slate-900 mt-1">{detailVenue.phone}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Chủ quán</p>
                  <p className="text-sm text-slate-900 mt-1">{detailVenue.ownerName}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Trạng thái</p>
                  <div className="mt-1">{getStatusBadge(detailVenue.status)}</div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Ngày tạo</p>
                  <p className="text-sm text-slate-900 mt-1">{formatDate(detailVenue.createdAt)}</p>
                </div>
              </div>

              {detailVenue.status === "Approved" && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Kích hoạt</p>
                  <span
                    className="inline-block mt-1 px-2.5 py-1 rounded-full text-xs font-bold"
                    style={{
                      background: detailVenue.isActive ? "#dcfce7" : "#f1f5f9",
                      color: detailVenue.isActive ? "#166534" : "#64748b",
                    }}
                  >
                    {detailVenue.isActive ? "Đang hoạt động" : "Vô hiệu hóa"}
                  </span>
                </div>
              )}

              {detailVenue.subscription && (
                <div className="pt-4 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Gói dịch vụ</p>
                  <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Gói:</span>
                      <span className="font-bold text-slate-900">{detailVenue.subscription.plan}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Trạng thái:</span>
                      <span className="font-bold text-slate-900">{detailVenue.subscription.status}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Ngày hết hạn:</span>
                      <span className="font-bold text-slate-900">{formatDate(detailVenue.subscription.endDate)}</span>
                    </div>
                  </div>
                </div>
              )}

              {detailVenue.status === "Pending" && (
                <div className="pt-4 border-t border-slate-100 flex gap-3">
                  <button
                    onClick={() => {
                      handleApprove(detailVenue.id);
                      setDetailVenue(null);
                    }}
                    disabled={processing === detailVenue.id}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50"
                    style={{ background: "#10b981" }}
                  >
                    {processing === detailVenue.id ? (
                      <ArrowPathIcon className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircleIcon className="w-4 h-4" />
                    )}
                    Phê duyệt
                  </button>
                  <button
                    onClick={() => {
                      handleReject(detailVenue.id);
                      setDetailVenue(null);
                    }}
                    disabled={processing === detailVenue.id}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50"
                    style={{ background: "#ef4444" }}
                  >
                    <XCircleIcon className="w-4 h-4" />
                    Từ chối
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
