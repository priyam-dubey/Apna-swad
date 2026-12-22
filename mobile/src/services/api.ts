import { AxiosError, create as createAxios, isAxiosError, type AxiosInstance } from "axios";
import { getApiUrl, isApiConfigured } from "@/constants/config";

/** Normalised error thrown by every service call. */
export class ApiError extends Error {
  readonly status?: number;
  readonly isNetwork: boolean;
  readonly isAuth: boolean;

  constructor(message: string, opts: { status?: number; isNetwork?: boolean } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = opts.status;
    this.isNetwork = opts.isNetwork ?? false;
    this.isAuth = opts.status === 401;
  }
}

interface AuthHandlers {
  getToken: () => string | null;
  /** Called when the backend answers 401 for a request that carried a token. */
  onUnauthorized: () => void;
}

let handlers: AuthHandlers = { getToken: () => null, onUnauthorized: () => {} };

/** The auth store registers itself here (avoids a services <-> store import cycle). */
export const registerAuthHandlers = (h: AuthHandlers): void => {
  handlers = h;
};

export const api: AxiosInstance = createAxios({ timeout: 20_000 });

// Request: resolve base URL at call time, attach the JWT in the `token` header the backend reads.
api.interceptors.request.use((config) => {
  if (!isApiConfigured()) {
    return Promise.reject(
      new ApiError("The app is not configured. Set EXPO_PUBLIC_API_URL to your backend address."),
    );
  }
  config.baseURL = getApiUrl();
  const token = handlers.getToken();
  if (token) config.headers.set("token", token);
  return config;
});

// Response: turn every failure into an ApiError with a user-presentable message.
api.interceptors.response.use(
  (res) => res,
  (error: unknown) => {
    if (error instanceof ApiError) return Promise.reject(error);

    if (isAxiosError(error)) {
      const err = error as AxiosError<{ message?: string }>;
      if (!err.response) {
        const timedOut = err.code === "ECONNABORTED";
        return Promise.reject(
          new ApiError(
            timedOut
              ? "The server took too long to respond. Please try again."
              : "Cannot reach the server. Check your internet connection and the API URL.",
            { isNetwork: true },
          ),
        );
      }
      const status = err.response.status;
      const hadToken = Boolean(err.config?.headers?.get?.("token"));
      if (status === 401 && hadToken) handlers.onUnauthorized();
      const message =
        err.response.data?.message ??
        (status >= 500 ? "Server error. Please try again later." : "Request failed.");
      return Promise.reject(new ApiError(message, { status }));
    }
    return Promise.reject(new ApiError("Something went wrong."));
  },
);

export const errorMessage = (e: unknown): string =>
  e instanceof Error ? e.message : "Something went wrong.";
