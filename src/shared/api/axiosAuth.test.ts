import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import axiosAuth, { getValidAccessToken } from "./axiosAuth";
import axiosClient from "./axiosClient";

const respond = (config: InternalAxiosRequestConfig, status: number, data: unknown = {}) => {
  const response = { data, status, statusText: "", headers: {}, config };
  return status < 400
    ? Promise.resolve(response)
    : Promise.reject(new AxiosError("failed", undefined, config, null, response));
};

const jwt = (secondsFromNow: number) => {
  const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + secondsFromNow }));
  return `header.${payload}.signature`;
};

describe("axiosAuth", () => {
  const refresh = vi.fn<AxiosAdapter>();

  beforeEach(() => {
    vi.stubGlobal("location", { href: "/orders" });
    localStorage.setItem("accessToken", "old");
    localStorage.setItem("refreshToken", "refresh-1");

    refresh.mockReset();
    refresh.mockImplementation((config) =>
      respond(config, 200, { accessToken: "new", refreshToken: "refresh-2" })
    );
    axiosClient.defaults.adapter = refresh;
    axiosAuth.defaults.adapter = (config) =>
      respond(config, config.headers.Authorization === "Bearer new" ? 200 : 401, { ok: true });
  });

  it("refreshes once for parallel requests and repeats all of them", async () => {
    const responses = await Promise.all([
      axiosAuth.get("/a"),
      axiosAuth.get("/b"),
      axiosAuth.get("/c"),
    ]);

    expect(responses.map((response) => response.status)).toEqual([200, 200, 200]);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem("refreshToken")).toBe("refresh-2");
  });

  it("rejects and goes to the login page when the refresh token is refused", async () => {
    refresh.mockImplementation((config) => respond(config, 401));

    await expect(axiosAuth.get("/a")).rejects.toThrow();

    expect(refresh).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem("accessToken")).toBeNull();
    expect(window.location.href).toBe("/login");
  });

  it("does not repeat a request that is refused again after refreshing", async () => {
    axiosAuth.defaults.adapter = (config) => respond(config, 401);

    await expect(axiosAuth.get("/a")).rejects.toThrow();

    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("renews an expired token before it is used for a hub connection", async () => {
    localStorage.setItem("accessToken", jwt(-60));
    expect(await getValidAccessToken()).toBe("new");

    const valid = jwt(300);
    localStorage.setItem("accessToken", valid);
    expect(await getValidAccessToken()).toBe(valid);
    expect(refresh).toHaveBeenCalledTimes(1);
  });
});
