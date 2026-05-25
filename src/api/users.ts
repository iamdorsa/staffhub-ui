import api from "./client";
import type {
  PaginatedResponse,
  User,
  UserListItem,
  Organization,
  Child,
} from "@/types/api";

export function getMe() {
  return api.get<User>("/me");
}

export function listUsers(params: {
  page?: number;
  page_size?: number;
  org_id?: number;
  search?: string;
  sort_by?: string;
  sort_dir?: string;
}) {
  return api.get<PaginatedResponse<UserListItem>>("/users", { params });
}

export function getUser(userId: number) {
  return api.get<User>(`/users/${userId}`);
}

export function createUser(data: {
  org_id: number;
  username: string;
  password?: string;
  phone_number?: string;
  auth_method?: string;
  profile: {
    first_name: string;
    last_name: string;
    national_id?: string;
    birth_date?: string;
    marital_status?: string;
    marriage_date?: string;
    spouse_first_name?: string;
    spouse_last_name?: string;
    grade?: string;
  };
}) {
  return api.post<User>("/users", data);
}

export function updateUser(
  userId: number,
  data: {
    phone_number?: string;
    auth_method?: string;
    profile?: {
      first_name?: string;
      last_name?: string;
      national_id?: string;
      birth_date?: string;
      marital_status?: string;
      marriage_date?: string;
      spouse_first_name?: string;
      spouse_last_name?: string;
      grade?: string;
    };
  },
) {
  return api.patch<User>(`/users/${userId}`, data);
}

export function deactivateUser(userId: number) {
  return api.delete<User>(`/users/${userId}`);
}

export function addChild(userId: number, data: { first_name?: string; birth_date: string }) {
  return api.post<Child>(`/users/${userId}/children`, data);
}

export function assignRoles(userId: number, roleIds: number[]) {
  return api.put(`/users/${userId}/roles`, { role_ids: roleIds });
}

export function listOrgs(params: { page?: number; page_size?: number; search?: string; sort_by?: string; sort_dir?: string }) {
  return api.get<PaginatedResponse<Organization>>("/orgs", { params });
}

export function createOrg(data: { code: string; name: string }) {
  return api.post<Organization>("/orgs", data);
}

export function updateOrg(orgId: number, data: { name?: string; is_active?: boolean }) {
  return api.patch<Organization>(`/orgs/${orgId}`, data);
}
