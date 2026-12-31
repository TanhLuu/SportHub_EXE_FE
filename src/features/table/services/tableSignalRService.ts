import * as signalR from "@microsoft/signalr";
import { getValidAccessToken } from "../../../shared/api/axiosAuth";
import { API_CONFIG } from "../../../shared/config/api";

class TableSignalRService {
  private connection: signalR.HubConnection | null = null;
  private readonly listeners = new Set<() => void>();

  /**
   * Calls the listener whenever a table of the user's venue changes.
   * The server chooses the venue from the token.
   */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    void this.connect();

    return () => {
      this.listeners.delete(listener);
    };
  }

  private async connect(): Promise<void> {
    if (this.connection || !localStorage.getItem("accessToken")) return;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(API_CONFIG.TABLE_HUB, {
        // Called again for every reconnect; the token from page load has expired by then.
        accessTokenFactory: getValidAccessToken,
      })
      .withAutomaticReconnect({ nextRetryDelayInMilliseconds: () => 5000 })
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    const notify = () => this.listeners.forEach((listener) => listener());
    connection.on("TableStatusChanged", notify);
    connection.onreconnected(notify);
    this.connection = connection;

    try {
      await connection.start();
    } catch (error) {
      this.connection = null;
      console.error("Live table updates are unavailable:", error);
    }
  }
}

export const tableSignalRService = new TableSignalRService();
