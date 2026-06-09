import * as signalR from "@microsoft/signalr";

export interface TableStatusChangedPayload {
  tableId: string;
  tableName: string;
  status: string;
}

class TableSignalRService {
  private connection: signalR.HubConnection | null = null;

  async start() {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      return;
    }

    const token = localStorage.getItem("accessToken");
    if (!token) {
      console.warn("No access token found, skipping TableHub SignalR connection");
      return;
    }

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(`${import.meta.env.VITE_API_BASE_URL}/hubs/tables`, {
        accessTokenFactory: () => token,
        transport: signalR.HttpTransportType.WebSockets | signalR.HttpTransportType.LongPolling,
        skipNegotiation: false,
      })
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: () => 5000,
      })
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    try {
      await this.connection.start();
      console.log("✅ SignalR Connected to Table Hub");
    } catch (err) {
      console.error("❌ SignalR TableHub connection error:", err);
    }
  }

  onTableStatusChanged(callback: (payload: TableStatusChangedPayload) => void) {
    if (!this.connection) return;
    this.connection.on("TableStatusChanged", (raw: any) => {
      callback({
        tableId: raw.TableId ?? raw.tableId,
        tableName: raw.TableName ?? raw.tableName,
        status: raw.Status ?? raw.status,
      });
    });
  }

  offTableStatusChanged() {
    this.connection?.off("TableStatusChanged");
  }

  async stop() {
    if (this.connection) {
      await this.connection.stop();
      this.connection = null;
    }
  }
}

export const tableSignalRService = new TableSignalRService();
