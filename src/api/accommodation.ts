import api from "./client";
import type {
  PaginatedResponse,
  Place,
  PlaceAnalytics,
  PlaceRating,
  PlaceRatingSummary,
  PlaceRoom,
  RoomType,
  Availability,
  OrgPlaceAccess,
  PricingRule,
  OrgSpecialPlan,
  UserPlanEligibility,
  Reservation,
  DiscountInfo,
  SpecialPlanRequest,
  Banner,
  RoomReservationCalendarItem,
} from "@/types/api";

export function listRoomTypes() {
  return api.get<RoomType[]>("/room-types");
}

export function listPlaces(params: { page?: number; page_size?: number; city?: string; is_active?: boolean; search?: string }) {
  return api.get<PaginatedResponse<Place>>("/places", { params });
}

export function getPlace(placeId: number) {
  return api.get<Place>(`/places/${placeId}`);
}

export function createPlace(data: { city: string; name: string; image_url?: string }) {
  return api.post<Place>("/places", data);
}

export function updatePlace(placeId: number, data: { city?: string; name?: string; address?: string; image_url?: string; is_active?: boolean }) {
  return api.patch<Place>(`/places/${placeId}`, data);
}

export function listRooms(placeId: number) {
  return api.get<PlaceRoom[]>(`/places/${placeId}/rooms`);
}

export function setRooms(placeId: number, rooms: { room_type_id: number; name?: string; total_rooms: number; capacity?: number; is_vip: boolean }[]) {
  return api.put<Place>(`/places/${placeId}/rooms`, rooms);
}

export function listAvailability(placeId: number, params?: { from_date?: string; to_date?: string; room_type_id?: number }) {
  return api.get<Availability[]>(`/places/${placeId}/availability`, { params });
}

export function setAvailability(placeId: number, data: { dates: string[]; room_type_id?: number; blocked_count: number }) {
  return api.put(`/places/${placeId}/availability`, data);
}

export function listUnavailableDates(placeId: number, params: { from_date: string; to_date: string; is_vip?: boolean; room_type_id?: number }) {
  return api.get<string[]>(`/places/${placeId}/unavailable-dates`, { params });
}

export function listOrgAccess(placeId: number) {
  return api.get<OrgPlaceAccess[]>(`/places/${placeId}/org-access`);
}

export function setOrgAccess(placeId: number, data: { org_id: number; is_allowed: boolean }) {
  return api.put(`/places/${placeId}/org-access`, data);
}

export function createPricingRule(data: {
  place_id: number;
  room_type_id: number;
  person_group: string;
  price_per_night: string;
  effective_from: string;
  effective_to?: string;
}) {
  return api.post<PricingRule>("/pricing-rules", data);
}

export function listPricingRules(placeId: number) {
  return api.get<PricingRule[]>(`/places/${placeId}/pricing-rules`);
}

export function createOrgSpecialPlan(data: {
  org_id: number;
  plan_type: string;
  eligible_from: string;
  eligible_until: string;
  place_ids?: number[];
}) {
  return api.post<OrgSpecialPlan>("/org-special-plans", data);
}

export function updateOrgSpecialPlan(planId: number, data: { eligible_from?: string; eligible_until?: string; is_active?: boolean; place_ids?: number[] }) {
  return api.patch<OrgSpecialPlan>(`/org-special-plans/${planId}`, data);
}

export function listOrgSpecialPlans(orgId: number) {
  return api.get<OrgSpecialPlan[]>(`/orgs/${orgId}/special-plans`);
}

export function listUserEligibility(userId: number) {
  return api.get<UserPlanEligibility[]>(`/users/${userId}/plan-eligibility`);
}

export function createReservation(data: {
  place_id: number;
  check_in_date: string;
  check_out_date: string;
  guests: { person_type: string; name?: string }[];
  use_special_plan?: boolean;
  vip?: boolean;
}) {
  return api.post<Reservation>("/reservations", data);
}

export function listMyReservations(params: { page?: number; page_size?: number; status?: string; sort_by?: string; sort_dir?: string }) {
  return api.get<PaginatedResponse<Reservation>>("/reservations/mine", { params });
}

export function listAllReservations(params: { page?: number; page_size?: number; status?: string; org_id?: number; place_id?: number; search?: string; sort_by?: string; sort_dir?: string; from_date?: string; to_date?: string }) {
  return api.get<PaginatedResponse<Reservation>>("/reservations", { params });
}

export function getReservationsCalendar(placeId: number, params: { from_date: string; to_date: string }) {
  return api.get<RoomReservationCalendarItem[]>(`/places/${placeId}/reservations-calendar`, { params });
}

export function adminCreateReservation(data: {
  user_id: number;
  place_id: number;
  room_type_id: number;
  check_in_date: string;
  check_out_date: string;
  is_vip?: boolean;
  status?: string;
  guests?: { person_type: string; name?: string }[];
}) {
  return api.post<Reservation>("/reservations/admin", data);
}

export function getReservation(reservationId: number) {
  return api.get<Reservation>(`/reservations/${reservationId}`);
}

export function reviewReservation(reservationId: number, action: "APPROVE" | "REJECT", removePlan?: boolean) {
  return api.post<Reservation>(`/reservations/${reservationId}/review`, { action, remove_plan: removePlan || false });
}

export function exportReservations(params: { status?: string; place_id?: number; from_date?: string; to_date?: string; search?: string }) {
  return api.get("/reservations/export", { params, responseType: "blob" });
}

export function cancelReservation(reservationId: number) {
  return api.post<Reservation>(`/reservations/${reservationId}/cancel`);
}

export function ratePlace(data: { place_id: number; score: number }) {
  return api.post<PlaceRating>("/place-ratings", data);
}

export function getPlaceRating(placeId: number) {
  return api.get<PlaceRatingSummary>(`/places/${placeId}/rating`);
}

export function listAllRatings() {
  return api.get<PlaceRatingSummary[]>("/place-ratings/summary");
}

export function getDiscountInfo() {
  return api.get<DiscountInfo>("/reservations/discount-info");
}

export function getPlaceAnalytics() {
  return api.get<PlaceAnalytics[]>("/analytics/places");
}

export function createPlanRequest(data: { plan_type: string }) {
  return api.post<SpecialPlanRequest>("/plan-requests", data);
}

export function listMyPlanRequests(params: { page?: number; page_size?: number }) {
  return api.get<PaginatedResponse<SpecialPlanRequest>>("/plan-requests/mine", { params });
}

export function listAllPlanRequests(params: { page?: number; page_size?: number; status?: string }) {
  return api.get<PaginatedResponse<SpecialPlanRequest>>("/plan-requests", { params });
}

export function reviewPlanRequest(requestId: number, data: {
  action: string;
  admin_note?: string;
  place_id?: number;
  room_type_id?: number;
  check_in_date?: string;
  check_out_date?: string;
}) {
  return api.post<SpecialPlanRequest>(`/plan-requests/${requestId}/review`, data);
}

export function getActiveBanner() {
  return api.get<Banner | null>("/banners/active");
}

export function listBanners() {
  return api.get<Banner[]>("/banners");
}

export function createBanner(data: { title: string; text: string; image_url?: string }) {
  return api.post<Banner>("/banners", data);
}

export function updateBanner(bannerId: number, data: { title?: string; text?: string; image_url?: string; is_active?: boolean }) {
  return api.patch<Banner>(`/banners/${bannerId}`, data);
}

export function deleteBanner(bannerId: number) {
  return api.delete(`/banners/${bannerId}`);
}
