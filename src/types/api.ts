export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface Organization {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
  created_at: string;
}

export interface Profile {
  first_name: string;
  last_name: string;
  national_id: string | null;
  birth_date: string | null;
  marital_status: string;
  marriage_date: string | null;
  spouse_first_name: string | null;
  spouse_last_name: string | null;
  grade: string | null;
  address: string | null;
  number_of_children: number;
}

export interface Child {
  id: number;
  first_name: string | null;
  birth_date: string;
}

export interface User {
  id: number;
  org_id: number;
  username: string;
  phone_number: string | null;
  auth_method: string;
  is_active: boolean;
  created_at: string;
  profile: Profile | null;
  children: Child[];
  roles: string[];
  org_name: string | null;
}

export interface UserListItem {
  id: number;
  org_id: number;
  username: string;
  is_active: boolean;
  first_name: string | null;
  last_name: string | null;
  national_id: string | null;
  org_name: string | null;
}

export interface RoomType {
  id: number;
  key: string;
  label: string;
  max_capacity: number;
}

export interface PlaceRoom {
  id: number;
  room_type: RoomType;
  name: string | null;
  total_rooms: number;
  capacity: number | null;
  is_vip: boolean;
}

export interface Place {
  id: number;
  city: string;
  name: string;
  address: string | null;
  image_url: string | null;
  is_active: boolean;
  rooms: PlaceRoom[];
}

export interface Availability {
  id: number;
  place_id: number;
  room_type_id: number | null;
  date: string;
  blocked_count: number;
  blocked_by_user_id: number | null;
}

export interface OrgPlaceAccess {
  id: number;
  org_id: number;
  place_id: number;
  is_allowed: boolean;
}

export interface PricingRule {
  id: number;
  place_id: number;
  room_type_id: number;
  person_group: string;
  price_per_night: string;
  effective_from: string;
  effective_to: string | null;
}

export interface OrgSpecialPlan {
  id: number;
  org_id: number;
  plan_type: string;
  eligible_from: string;
  eligible_until: string;
  is_active: boolean;
  place_ids: number[];
  created_at: string;
}

export interface UserPlanEligibility {
  id: number;
  user_id: number;
  plan_type: string;
  org_id: number;
  is_used: boolean;
  eligible_from: string;
  eligible_until: string;
  place_ids: number[];
  created_at: string;
}

export interface Guest {
  id: number;
  person_type: string;
  name: string | null;
  is_extra: boolean;
  extra_charge: string;
}

export interface PlaceRating {
  id: number;
  user_id: number;
  place_id: number;
  score: number;
  created_at: string;
}

export interface PlaceRatingSummary {
  place_id: number;
  average_score: number;
  total_ratings: number;
}

export interface PlaceAnalytics {
  place_id: number;
  place_name: string;
  reservation_count: number;
  average_score: number;
  total_ratings: number;
}

export interface DiscountInfo {
  shamsi_year: number;
  usage_count: number;
  next_discount_percent: number;
}

export interface SpecialPlanRequest {
  id: number;
  user_id: number;
  org_id: number;
  plan_type: string;
  status: string;
  admin_note: string | null;
  place_id: number | null;
  room_type_id: number | null;
  check_in_date: string | null;
  check_out_date: string | null;
  reservation_id: number | null;
  reviewed_by_user_id: number | null;
  reviewed_at: string | null;
  created_at: string;
  user_display_name: string | null;
  place_name: string | null;
  room_type_label: string | null;
}

export interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  reference_type: string | null;
  reference_id: number | null;
  created_at: string;
}

export interface UnreadCount {
  count: number;
}

export interface Reservation {
  id: number;
  user_id: number;
  org_id: number;
  place_id: number;
  room_type_id: number;
  check_in_date: string;
  check_out_date: string;
  nights: number;
  status: string;
  is_vip: boolean;
  admin_deadline_at: string;
  total_price: string;
  discount_percent: number;
  final_price: string;
  user_plan_eligibility_id: number | null;
  reviewed_by_user_id: number | null;
  reviewed_at: string | null;
  created_at: string;
  guests: Guest[];
  user_display_name: string | null;
  place_name: string | null;
}

export interface CalendarReservationInfo {
  reservation_id: number;
  user_display_name: string | null;
  status: string;
  check_in_date: string;
  check_out_date: string;
}

export interface RoomReservationCalendarItem {
  date: string;
  room_type_id: number;
  room_type_key: string;
  is_vip: boolean;
  total_rooms: number;
  reserved_count: number;
  blocked_count: number;
  available_count: number;
  reservations: CalendarReservationInfo[];
}

export interface Banner {
  id: number;
  title: string;
  text: string;
  image_url: string | null;
  is_active: boolean;
  created_by_user_id: number | null;
  created_at: string;
}
