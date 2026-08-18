import http from "./http";
import type { ApiResponse, AuthResponse, User } from "../types";

export async function login(email: string, password: string): Promise<AuthResponse> {
  const response = await http.post<AuthResponse>("/login", { email, password });
  return response.data;
}

export async function register(
  name: string,
  email: string,
  password: string,
  passwordConfirmation: string,
): Promise<AuthResponse> {
  const response = await http.post<AuthResponse>("/register", {
    name,
    email,
    password,
    password_confirmation: passwordConfirmation,
  });
  return response.data;
}

export async function logout(): Promise<void> {
  await http.post("/logout");
}

export async function fetchCurrentUser(): Promise<User> {
  const response = await http.get<ApiResponse<User>>("/user");
  return response.data.data;
}
