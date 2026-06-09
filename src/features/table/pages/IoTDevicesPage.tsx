import { useEffect, useMemo, useState } from "react";
import { Cpu, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { DashboardLayout } from "../../../shared/components";
import { tableService } from "../services/tableService";
import type { BilliardTable } from "../types/table.types";

export default function IoTDevicesPage() {
  const [tables, setTables] = useState<BilliardTable[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const data = await tableService.getAll();
      setTables(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const pingAll = async () => {
    setRefreshing(true);
    const withDevice = tables.filter((table) => table.device);
    await Promise.allSettled(withDevice.map((table) => tableService.pingDevice(table.id)));
    const reloaded = await tableService.getAll();
    setTables(reloaded);
    setRefreshing(false);
  };

  const summary = useMemo(() => {
    const deviceTables = tables.filter((t) => t.device);
    const online = deviceTables.filter((t) => t.device?.isOnline).length;
    return {
      total: deviceTables.length,
      online,
      offline: Math.max(0, deviceTables.length - online),
    };
  }, [tables]);

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 style={{ fontSize: "1.375rem", fontWeight: 700, color: "#1e293b" }}>IoT Devices</h1>
            <p style={{ fontSize: "0.8125rem", color: "#64748b", marginTop: 2 }}>
              Theo doi va kiem tra trang thai thiet bi dieu khien ban bi-da.
            </p>
          </div>
          <button
            onClick={pingAll}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold"
            style={{ background: "#e2e8f0", color: "#334155" }}
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Ping all
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500 font-semibold">Total Devices</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{summary.total}</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-xs uppercase tracking-wide text-emerald-700 font-semibold">Online</p>
            <p className="text-3xl font-bold text-emerald-700 mt-2">{summary.online}</p>
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4">
            <p className="text-xs uppercase tracking-wide text-rose-700 font-semibold">Offline</p>
            <p className="text-3xl font-bold text-rose-700 mt-2">{summary.offline}</p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 text-sm font-semibold text-slate-700">Device list by table</div>
          {loading ? (
            <div className="p-6 text-sm text-slate-500">Dang tai du lieu...</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {tables
                .filter((table) => table.device)
                .map((table) => {
                  const online = !!table.device?.isOnline;
                  return (
                    <div key={table.id} className="px-4 py-3 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                          <Cpu size={18} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">{table.name}</p>
                          <p className="text-xs text-slate-500 truncate">{table.device?.deviceName || "ESP8266"} - {table.device?.ipAddress}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded ${online ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                          {online ? <Wifi size={14} /> : <WifiOff size={14} />}
                          {online ? "Online" : "Offline"}
                        </span>
                        <button
                          onClick={async () => {
                            try {
                              await tableService.pingDevice(table.id);
                            } catch {
                              setTables((prev) =>
                                prev.map((t) =>
                                  t.id === table.id && t.device
                                    ? { ...t, device: { ...t.device, isOnline: false } }
                                    : t
                                )
                              );
                            } finally {
                              const data = await tableService.getAll();
                              setTables(data);
                            }
                          }}
                          className="text-xs font-semibold text-blue-600 hover:underline"
                        >
                          Ping
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
