import http from "./http";
import type { ApiResponse, Product } from "../types";

export async function fetchProducts(): Promise<Product[]> {
  const response = await http.get<ApiResponse<Product[]>>("/products");
  return response.data.data;
}

export async function fetchProduct(id: number): Promise<Product> {
  const response = await http.get<ApiResponse<Product>>(`/products/${id}`);
  return response.data.data;
}

export interface ProductPayload {
  name: string;
  category: string;
  description: string;
  image_url: string | null;
  price: number;
  stock: number;
}

export async function createProduct(payload: ProductPayload): Promise<Product> {
  const response = await http.post<ApiResponse<Product>>("/admin/products", payload);
  return response.data.data;
}

export async function updateProduct(id: number, payload: ProductPayload): Promise<Product> {
  const response = await http.put<ApiResponse<Product>>(`/admin/products/${id}`, payload);
  return response.data.data;
}

export async function updateProductStock(id: number, stock: number): Promise<Product> {
  const response = await http.patch<ApiResponse<Product>>(`/admin/products/${id}/stock`, { stock });
  return response.data.data;
}

export async function deleteProduct(id: number): Promise<void> {
  await http.delete(`/admin/products/${id}`);
}
