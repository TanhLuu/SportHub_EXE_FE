import { useState, useEffect } from "react";
import { Cog6ToothIcon, EyeIcon, EyeSlashIcon, CheckCircleIcon, ExclamationTriangleIcon, ArrowPathIcon } from "@heroicons/react/24/outline";
import { DashboardLayout } from "../../../shared/components";
import { aiApi } from "../api/aiApi";
import type { AiProviderSettingsResponse, UpdateAiProviderSettingsRequest } from "../types/ai.types";

export default function AdminAiSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);

  const [settings, setSettings] = useState<AiProviderSettingsResponse | null>(null);
  const [form, setForm] = useState<UpdateAiProviderSettingsRequest>({
    apiKey: "",
    model: "openrouter/free",
    baseUrl: "https://openrouter.ai/api/v1",
    isEnabled: true,
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await aiApi.getAiSettings();
      setSettings(data);
      if (data.isConfigured) {
        setForm((f) => ({
          ...f,
          model: data.model,
          baseUrl: data.baseUrl,
          isEnabled: data.isEnabled,
          apiKey: "",
        }));
      }
    } catch (err: any) {
      setError("Không thể tải cấu hình AI. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!form.apiKey.trim()) {
      setError("API Key không được để trống.");
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await aiApi.updateAiSettings(form);
      setSettings(result);
      setForm((f) => ({ ...f, apiKey: "" }));
      setShowKey(false);
      setSuccess("Cấu hình AI đã được lưu thành công!");
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Lưu thất bại. Vui lòng thử lại.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <ArrowPathIcon className="w-8 h-8 text-blue-500 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Cog6ToothIcon className="w-7 h-7 text-blue-600" />
            Cấu hình AI Provider
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Quản lý API key OpenRouter để kích hoạt tính năng AI Insights cho quán bida.
          </p>
        </div>

        {/* Current Status */}
        {settings && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-600 mb-3 uppercase tracking-wider">Trạng thái hiện tại</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-500 mb-1">Provider</p>
                <p className="text-sm font-bold text-slate-800">{settings.providerName}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-500 mb-1">Model</p>
                <p className="text-sm font-bold text-slate-800">{settings.model}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-500 mb-1">API Key</p>
                <p className="text-sm font-bold text-slate-800 font-mono">{settings.maskedApiKey || "—"}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-500 mb-1">Trạng thái</p>
                <span
                  className="inline-block text-xs font-bold px-2.5 py-1 rounded-full"
                  style={{
                    background: settings.isEnabled ? "#dcfce7" : "#fef9c3",
                    color: settings.isEnabled ? "#166534" : "#92400e",
                  }}
                >
                  {settings.isEnabled ? "Hoạt động" : "Bị tắt"}
                </span>
              </div>
            </div>
            {settings.updatedAt && (
              <p className="text-xs text-slate-400 mt-3">Cập nhật lần cuối: {new Date(settings.updatedAt).toLocaleString("vi-VN")}</p>
            )}
          </div>
        )}

        {/* Alerts */}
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

        {/* Form */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Cập nhật cấu hình</h3>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">API Key OpenRouter *</label>
            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                value={form.apiKey}
                onChange={(e) => setForm((f) => ({ ...f, apiKey: e.target.value }))}
                placeholder={settings?.isConfigured ? "Nhập key mới để cập nhật (bỏ trống = giữ nguyên)" : "sk-or-v1-..."}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all pr-12"
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showKey ? <EyeSlashIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Model</label>
              <input
                type="text"
                value={form.model}
                onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
              <p className="text-xs text-slate-400 mt-1">Mặc định: openrouter/free</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Base URL</label>
              <input
                type="text"
                value={form.baseUrl}
                onChange={(e) => setForm((f) => ({ ...f, baseUrl: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setForm((f) => ({ ...f, isEnabled: !f.isEnabled }))}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.isEnabled ? "bg-blue-600" : "bg-slate-300"}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${form.isEnabled ? "translate-x-6" : "translate-x-1"}`}
              />
            </button>
            <span className="text-sm font-medium text-slate-700">
              {form.isEnabled ? "AI Insights đang bật" : "AI Insights đang tắt"}
            </span>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={loadSettings}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-slate-300 text-slate-600 hover:bg-slate-50 transition-all"
            >
              Hủy
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50 transition-all"
              style={{ background: "linear-gradient(135deg,#2563eb,#1d4ed8)" }}
            >
              {saving && <ArrowPathIcon className="w-4 h-4 animate-spin" />}
              {saving ? "Đang lưu..." : "Lưu cấu hình"}
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
