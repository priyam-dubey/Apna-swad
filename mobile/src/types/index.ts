// Types mirror the real backend responses (backend/controllers/*.js, backend/models/*.js).

export interface ApiEnvelope {
  success: boolean;
  message?: string;
}

export type UserRole = "user" | "admin";

/** POST /api/user/login and /api/user/register */
export interface AuthResponse extends ApiEnvelope {
  token?: string;
  role?: UserRole;
}

/** foodModel: GET /api/food/list -> data[] */
export interface Food {
  _id: string;
  name: string;
  description: string;
  price: number;
  /** File name only; full URL is `${API_URL}/images/${image}` */
  image: string;
  category: string;
}

export interface FoodListResponse extends ApiEnvelope {
  data?: Food[];
}

/** userModel.cartData: { [foodId]: quantity } */
export type CartMap = Record<string, number>;

export interface CartResponse extends ApiEnvelope {
  cartData?: CartMap;
}

/** Fields the web checkout form sends and the admin panel reads. */
export interface Address {
  firstName: string;
  lastName: string;
  email: string;
  street: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
  phone: string;
}

/** Item shape stored in an order: the full food document plus `quantity`. */
export interface OrderItem extends Food {
  quantity: number;
}

export type OrderStatus = "Food Processing" | "Out for delivery" | "Delivered";

/** orderModel */
export interface Order {
  _id: string;
  userId: string;
  items: OrderItem[];
  amount: number;
  address: Address;
  status: OrderStatus;
  date: string;
  payment: boolean;
}

export interface OrdersResponse extends ApiEnvelope {
  data?: Order[];
}

export interface PlaceOrderRequest {
  items: OrderItem[];
  amount: number;
  address: Address;
}

export interface PlaceOrderResponse extends ApiEnvelope {
  session_url?: string;
}

export interface SessionUser {
  email: string;
  name?: string;
  role: UserRole;
}
