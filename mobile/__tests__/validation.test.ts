import { addressSchema, loginSchema, registerSchema } from "@/utils/validation";

const address = { firstName: "A", lastName: "B", email: "a@b.co", street: "12 MG Road", city: "Patna", state: "Bihar", zipcode: "800001", country: "India", phone: "+91 98765 43210" };

describe("validation", () => {
  it("login requires a valid email and a password", () => {
    expect(loginSchema.safeParse({ email: "x", password: "p" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "x@y.com", password: "" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "x@y.com", password: "p" }).success).toBe(true);
  });
  it("register mirrors backend rules (password >= 8) and checks confirmation", () => {
    const base = { name: "Priyam", email: "p@x.com", password: "password1", confirmPassword: "password1" };
    expect(registerSchema.safeParse(base).success).toBe(true);
    expect(registerSchema.safeParse({ ...base, password: "short", confirmPassword: "short" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, confirmPassword: "different1" }).success).toBe(false);
  });
  it("address accepts a complete address and rejects bad phone / empty fields", () => {
    expect(addressSchema.safeParse(address).success).toBe(true);
    expect(addressSchema.safeParse({ ...address, phone: "abc" }).success).toBe(false);
    expect(addressSchema.safeParse({ ...address, city: "" }).success).toBe(false);
  });
});
