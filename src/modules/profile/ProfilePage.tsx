import { useQuery } from "@tanstack/react-query";
import { t } from "@/i18n";
import { getMe } from "@/api/users";
import { listUserEligibility, listMyReservations } from "@/api/accommodation";
import { useAuthStore } from "@/stores/auth";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { formatShamsi, formatPrice } from "@/lib/date";

export function ProfilePage() {
  const { userId, roles } = useAuthStore();

  const { data: user, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: () => getMe().then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  });

  const { data: eligibility } = useQuery({
    queryKey: ["my-eligibility", userId],
    queryFn: () => listUserEligibility(userId!).then((r) => r.data),
    enabled: !!userId,
  });

  const { data: reservations } = useQuery({
    queryKey: ["my-reservations", 1],
    queryFn: () => listMyReservations({ page: 1, page_size: 5 }).then((r) => r.data),
  });

  if (isLoading || !user) {
    return <p className="text-sm text-slate-400 py-8">{t("common.loading")}</p>;
  }

  const p = user.profile;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">{t("nav.profile")}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <Card title="اطلاعات حساب">
          <dl className="space-y-3 text-sm">
            <Row label={t("user.username")} value={<span dir="ltr">{user.username}</span>} />
            <Row label={t("user.phoneNumber")} value={user.phone_number || "-"} />
            <Row label={t("user.roles")} value={roles.map((r) => t(`role.${r}`)).join("، ") || "-"} />
          </dl>
        </Card>

        <Card title="اطلاعات شخصی">
          {p ? (
            <dl className="space-y-3 text-sm">
              <Row label={t("user.firstName")} value={p.first_name} />
              <Row label={t("user.lastName")} value={p.last_name} />
              <Row label={t("user.nationalId")} value={p.national_id || "-"} />
              <Row label={t("user.birthDate")} value={p.birth_date ? formatShamsi(p.birth_date) : "-"} />
              <Row label={t("user.maritalStatus")} value={t(`user.${p.marital_status.toLowerCase()}`)} />
              {p.marital_status === "MARRIED" && (
                <>
                  <Row label={t("user.spouseFirstName")} value={p.spouse_first_name || "-"} />
                  <Row label={t("user.spouseLastName")} value={p.spouse_last_name || "-"} />
                </>
              )}
              <Row label={t("user.numberOfChildren")} value={String(p.number_of_children)} />
              <Row label={t("user.grade")} value={p.grade || "-"} />
            </dl>
          ) : (
            <p className="text-sm text-slate-400">پروفایلی ثبت نشده</p>
          )}
        </Card>

        <Card title={t("user.children")}>
          {user.children.length > 0 ? (
            <div className="space-y-2">
              {user.children.map((c) => (
                <div key={c.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <span className="text-sm text-slate-700">{c.first_name || "-"}</span>
                  <span className="text-xs text-slate-500">{formatShamsi(c.birth_date)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-4">{t("common.noData")}</p>
          )}
        </Card>

        <Card title={t("plan.title")}>
          {eligibility && eligibility.length > 0 ? (
            <div className="space-y-2">
              {eligibility.map((e) => (
                <div key={e.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <span className="text-sm font-medium text-slate-700">
                      {e.plan_type === "NEW_MARRIAGE" ? t("plan.newMarriage") : t("plan.newChild")}
                    </span>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatShamsi(e.eligible_from)} - {formatShamsi(e.eligible_until)}
                    </p>
                  </div>
                  <span className={`text-xs font-medium ${e.is_used ? "text-slate-400" : "text-emerald-600"}`}>
                    {e.is_used ? "استفاده شده" : "فعال"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-4">{t("common.noData")}</p>
          )}
        </Card>

        <Card title="آخرین رزروها" className="md:col-span-2">
          {reservations?.items.length ? (
            <div className="space-y-2">
              {reservations.items.map((r) => (
                <div key={r.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-3 bg-slate-50 rounded-lg">
                  <div className="min-w-0">
                    <span className="text-sm font-medium text-slate-700">رزرو #{r.id}</span>
                    <p className="text-xs text-slate-500">
                      {formatShamsi(r.check_in_date)} - {formatShamsi(r.check_out_date)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm text-slate-600">{formatPrice(r.final_price)}</span>
                    <StatusBadge status={r.status} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-4">{t("common.noData")}</p>
          )}
        </Card>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-slate-500 shrink-0">{label}</dt>
      <dd className="text-slate-800 font-medium truncate text-left">{value}</dd>
    </div>
  );
}
