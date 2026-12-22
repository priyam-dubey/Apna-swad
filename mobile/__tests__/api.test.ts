import MockAdapter from "./helpers/mockAdapter";
import { api, ApiError, registerAuthHandlers } from "@/services/api";

describe("central axios instance", () => {
  const OLD = process.env.EXPO_PUBLIC_API_URL;
  afterAll(() => { process.env.EXPO_PUBLIC_API_URL = OLD; });

  it("rejects with a clear error when EXPO_PUBLIC_API_URL is missing", async () => {
    process.env.EXPO_PUBLIC_API_URL = "";
    await expect(api.get("/x")).rejects.toThrow(/EXPO_PUBLIC_API_URL/);
  });

  it("adds baseURL + token header, and signs out on 401 with a token", async () => {
    process.env.EXPO_PUBLIC_API_URL = "http://10.0.2.2:4000/";
    const onUnauthorized = jest.fn();
    registerAuthHandlers({ getToken: () => "jwt-123", onUnauthorized });
    const m = new MockAdapter(api);
    m.onGet("/secure").reply((config) => {
      expect(config.baseURL).toBe("http://10.0.2.2:4000");
      expect(config.headers.get("token")).toBe("jwt-123");
      return [401, { success: false, message: "Invalid or expired token. Please login again." }];
    });
    await expect(api.get("/secure")).rejects.toMatchObject({ status: 401, isAuth: true, message: expect.stringMatching(/expired/) });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it("maps a missing response to a network ApiError", async () => {
    process.env.EXPO_PUBLIC_API_URL = "http://x";
    registerAuthHandlers({ getToken: () => null, onUnauthorized: jest.fn() });
    const m = new MockAdapter(api);
    m.onGet("/down").networkError();
    const err = await api.get("/down").catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).isNetwork).toBe(true);
  });
});
