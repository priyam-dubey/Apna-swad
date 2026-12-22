import { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from "axios";

type Handler = (config: InternalAxiosRequestConfig) => [number, unknown];

/** Tiny axios adapter stub so tests need no extra dependency. */
export default class MockAdapter {
  private routes = new Map<string, Handler | "network">();
  constructor(instance: AxiosInstance) {
    instance.defaults.adapter = async (config) => {
      const key = `${(config.method ?? "get").toUpperCase()} ${config.url}`;
      const h = this.routes.get(key);
      if (!h || h === "network") throw new AxiosError("Network Error", "ERR_NETWORK", config);
      const [status, data] = h(config);
      const response = { status, data, statusText: "", headers: {}, config };
      if (status >= 400) throw new AxiosError(`HTTP ${status}`, "ERR_BAD_REQUEST", config, null, response);
      return response;
    };
  }
  onGet(url: string) {
    return {
      reply: (h: Handler) => void this.routes.set(`GET ${url}`, h),
      networkError: () => void this.routes.set(`GET ${url}`, "network"),
    };
  }
}
