export interface User {
  id: number;
  name: string;
  email: string;
  role: "customer" | "admin";
}

export type ProductCategory = "bakery" | "sarapan" | "frozen_food" | "catering";

export interface Product {
  id: number;
  name: string;
  category: ProductCategory;
  description: string | null;
  image_url: string | null;
  price: string;
  stock: number;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  item_name: string | null;
  unit_price: string | null;
  quantity: number;
  subtotal: number;
}

export interface Payment {
  id: number;
  order_id: number;
  transaction_id: string;
  amount: string;
  status: "pending" | "paid" | "failed" | "expired";
  paid_at: string | null;
}

export type OrderStatus =
  | "pending"
  | "partially_paid"
  | "paid"
  | "cancelled"
  | "failed";

export interface Order {
  id: number;
  user_id: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  total: string;
  payment_type: "full" | "partial";
  payment_method: "online" | "whatsapp";
  category: ProductCategory | null;
  paid_amount: string;
  remaining_amount: string;
  status: OrderStatus;
  due_date: string | null;
  created_at: string;
  items: OrderItem[];
  payments?: Payment[];
  user?: User | null;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ApiResponse<T> {
  message: string;
  data: T;
}

export interface AuthResponse {
  message: string;
  data: User;
  token: string;
}

export interface CreateOrderResponse {
  message: string;
  data: Order;
  invoice_url: string;
}
