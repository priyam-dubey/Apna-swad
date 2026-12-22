import { useCartStore } from "@/store/cartStore";
import * as cartService from "@/services/cartService";

jest.mock("@/services/cartService");
const svc = cartService as jest.Mocked<typeof cartService>;

const flush = async () => { for (let i = 0; i < 10; i++) await new Promise((r) => setImmediate(r)); };

beforeEach(() => {
  jest.resetAllMocks();
  useCartStore.setState({ items: {}, loading: false, error: null });
});

describe("cart store", () => {
  it("updates optimistically and sends requests one at a time", async () => {
    let inFlight = 0;
    let maxInFlight = 0;
    svc.addToCart.mockImplementation(async () => {
      inFlight++; maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise((r) => setTimeout(r, 5));
      inFlight--;
    });
    const { add } = useCartStore.getState();
    add("a"); add("a"); add("a");
    expect(useCartStore.getState().items).toEqual({ a: 3 }); // instant UI update
    await flush(); await new Promise((r) => setTimeout(r, 40));
    expect(svc.addToCart).toHaveBeenCalledTimes(3);
    expect(maxInFlight).toBe(1); // backend read-modify-write would lose updates otherwise
  });

  it("drops the key when quantity reaches 0 and never goes negative", async () => {
    svc.addToCart.mockResolvedValue(); svc.removeFromCart.mockResolvedValue();
    const s = useCartStore.getState();
    s.add("a"); s.remove("a"); s.remove("a");
    expect(useCartStore.getState().items).toEqual({});
    await flush();
    expect(svc.removeFromCart).toHaveBeenCalledTimes(1);
  });

  it("re-reads the server cart when a request fails", async () => {
    svc.addToCart.mockRejectedValue(new Error("boom"));
    svc.getCart.mockResolvedValue({ a: 1 });
    useCartStore.setState({ items: { a: 1 } });
    useCartStore.getState().add("a");
    await flush();
    expect(useCartStore.getState().items).toEqual({ a: 1 });
    expect(useCartStore.getState().error).toBe("boom");
    expect(svc.getCart).toHaveBeenCalled();
  });

  it("restore() rebuilds quantities on the server", async () => {
    svc.addToCart.mockResolvedValue(); svc.getCart.mockResolvedValue({ a: 2, b: 1 });
    const line = (id: string, q: number) => ({ _id: id, name: id, description: "", price: 1, image: "", category: "", quantity: q });
    await useCartStore.getState().restore([line("a", 2), line("b", 1)]);
    expect(svc.addToCart.mock.calls.map((c) => c[0])).toEqual(["a", "a", "b"]);
    expect(useCartStore.getState().items).toEqual({ a: 2, b: 1 });
  });
});
