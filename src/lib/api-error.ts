import type { AxiosError } from "axios";
import type { ApiError } from "@/types/api";

export function getApiErrorMessage(err: unknown, fallback = "خطایی رخ داد"): string {
  const axiosErr = err as AxiosError<ApiError>;
  return axiosErr?.response?.data?.error?.message || fallback;
}
