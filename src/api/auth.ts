import api from "./client";
import type { TokenResponse } from "@/types/api";

export function login(username: string, password: string) {
  return api.post<TokenResponse>("/auth/login", { username, password });
}

export function refreshToken(refresh_token: string) {
  return api.post<TokenResponse>("/auth/refresh", { refresh_token });
}

export function sendOtp(username: string) {
  return api.post<{ message: string }>("/auth/otp/send", { username });
}

export function verifyOtp(username: string, otp_code: string) {
  return api.post<TokenResponse>("/auth/otp/verify", { username, otp_code });
}
