import api from "./client";
import type { PaginatedResponse, Notification, UnreadCount } from "@/types/api";

export function listNotifications(params: { page?: number; page_size?: number }) {
  return api.get<PaginatedResponse<Notification>>("/notifications", { params });
}

export function getUnreadCount() {
  return api.get<UnreadCount>("/notifications/unread-count");
}

export function markAsRead(notificationId: number) {
  return api.post(`/notifications/${notificationId}/read`);
}

export function markAllAsRead() {
  return api.post("/notifications/read-all");
}
