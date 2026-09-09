import http from "./http";
import type { ApiResponse, CreateOrderResponse, Order, OrderStatus } from "../types";

export interface CreateOrderPayload {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  payment_type: "full" | "partial";
  payment_method: "online" | "whatsapp";
  due_date?: string;
  items: { product_id: number; quantity: number }[];
}

export async function createOrder(payload: CreateOrderPayload): Promise<CreateOrderResponse> {
  const response = await http.post<CreateOrderResponse>("/orders", payload);
  return response.data;
}

export async function fetchMyOrders(): Promise<Order[]> {
  const response = await http.get<ApiResponse<Order[]>>("/orders");
  return response.data.data;
}

export async function fetchOrder(id: number): Promise<Order> {
  const response = await http.get<ApiResponse<Order>>(`/orders/${id}`);
  return response.data.data;
}

export async function payRemaining(orderId: number): Promise<CreateOrderResponse> {
  const response = await http.post<CreateOrderResponse>(`/orders/${orderId}/pay-remaining`);
  return response.data;
}

export async function fetchAdminOrders(): Promise<Order[]> {
  const response = await http.get<ApiResponse<Order[]>>("/admin/orders");
  return response.data.data;
}

export async function fetchAdminOrder(id: number): Promise<Order> {
  const response = await http.get<ApiResponse<Order>>(`/admin/orders/${id}`);
  return response.data.data;
}

export async function updateOrderStatus(id: number, status: OrderStatus): Promise<Order> {
  const response = await http.patch<ApiResponse<Order>>(`/admin/orders/${id}`, { status });
  return response.data.data;
}

export async function deleteOrder(id: number): Promise<void> {
  await http.delete(`/admin/orders/${id}`);
}

export async function adminCreateOrder(payload: CreateOrderPayload): Promise<CreateOrderResponse> {
  const response = await http.post<CreateOrderResponse>("/admin/orders", payload);
  return response.data;
}
