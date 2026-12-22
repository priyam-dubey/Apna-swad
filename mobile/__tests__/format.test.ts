import { cartLines, deliveryFeeFor, formatPrice, itemCount, subtotalOf, totalOf } from "@/utils/format";
import type { Food } from "@/types";

const food = (id: string, price: number): Food => ({ _id: id, name: `Food ${id}`, description: "d", price, image: `${id}.png`, category: "Salad" });
const foods = [food("a", 100), food("b", 50), food("c", 12)];

describe("cart maths (must match web Cart/PlaceOrder and backend)", () => {
  it("builds lines only for items with quantity > 0 and known ids", () => {
    const lines = cartLines({ a: 2, b: 0, c: 1, ghost: 5 }, foods);
    expect(lines.map((l) => [l._id, l.quantity])).toEqual([["a", 2], ["c", 1]]);
  });
  it("subtotal sums price * quantity", () => {
    expect(subtotalOf(cartLines({ a: 2, c: 3 }, foods))).toBe(236);
  });
  it("adds the flat ₹2 delivery fee only when the cart is not empty", () => {
    expect(deliveryFeeFor(0)).toBe(0);
    expect(totalOf(0)).toBe(0);
    expect(totalOf(236)).toBe(238);
  });
  it("counts items for the tab badge, ignoring non-positive quantities", () => {
    expect(itemCount({ a: 2, b: 0, c: 3 })).toBe(5);
  });
  it("formats prices", () => {
    expect(formatPrice(238)).toBe("₹238");
    expect(formatPrice(99.5)).toBe("₹99.50");
  });
});
