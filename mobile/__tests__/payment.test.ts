import { parsePaymentRedirect } from "@/utils/payment";

describe("parsePaymentRedirect", () => {
  it("detects the backend success_url", () => {
    expect(parsePaymentRedirect("http://localhost:5173/verify?success=true&orderId=abc123")).toEqual({ success: true, orderId: "abc123" });
  });
  it("detects the backend cancel_url", () => {
    expect(parsePaymentRedirect("https://apna-swad-six.vercel.app/verify?success=false&orderId=abc123")).toEqual({ success: false, orderId: "abc123" });
  });
  it("ignores Stripe pages and malformed URLs", () => {
    expect(parsePaymentRedirect("https://checkout.stripe.com/c/pay/cs_test_1")).toBeNull();
    expect(parsePaymentRedirect("https://x.com/verify?success=maybe&orderId=1")).toBeNull();
    expect(parsePaymentRedirect("https://x.com/verify?success=true")).toBeNull();
    expect(parsePaymentRedirect("not a url")).toBeNull();
  });
});
