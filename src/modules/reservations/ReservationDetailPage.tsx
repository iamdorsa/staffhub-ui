import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { t } from "@/i18n";
import { getReservation, reviewReservation, cancelReservation } from "@/api/accommodation";
import { useAuthStore } from "@/stores/auth";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { formatShamsi, formatShamsiDateTime, formatPrice } from "@/lib/date";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  HiOutlineArrowRight,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineNoSymbol,
  HiOutlineExclamationTriangle,
  HiOutlineSparkles,
} from "react-icons/hi2";

export function ReservationDetailPage() {
  const { reservationId } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { isSuperAdmin, roles, userId } = useAuthStore();
  const isAdmin = isSuperAdmin || roles.includes("ORG_ADMIN");
  const id = Number(reservationId);

  const { data: res, isLoading } = useQuery({
    queryKey: ["reservation", id],
    queryFn: () => getReservation(id).then((r) => r.data),
  });

  const approveMutation = useMutation({
    mutationFn: () => reviewReservation(id, "APPROVE"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reservation", id] });
      toast.success("رزرو تایید شد");
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const approveRemovePlanMutation = useMutation({
    mutationFn: () => reviewReservation(id, "APPROVE", true),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reservation", id] });
      toast.success(t("plan.planRemoved") + " — " + "رزرو تایید شد");
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const rejectMutation = useMutation({
    mutationFn: () => reviewReservation(id, "REJECT"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reservation", id] });
      toast.success("رزرو رد شد");
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const cancelMutation = useMutation({
    mutationFn: () => cancelReservation(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reservation", id] });
      toast.success("رزرو لغو شد");
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  if (isLoading || !res) {
    return <p className="text-sm text-slate-400 py-8">{t("common.loading")}</p>;
  }

  const guestTypeLabel = (type: string) => {
    const map: Record<string, string> = {
      EMPLOYEE: t("reservation.employee"),
      SPOUSE: t("reservation.spouse"),
      CHILD: t("reservation.child"),
      GUEST: t("reservation.guestPerson"),
    };
    return map[type] || type;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <HiOutlineArrowRight className="w-4 h-4" />
          {t("common.back")}
        </Button>
        <h1 className="text-lg sm:text-xl font-bold text-slate-800">
          {t("reservation.detail")} #{res.id}
        </h1>
        <StatusBadge status={res.status} />
      </div>

      {res.status === "EXPIRED" && (
        <div className="flex items-start gap-3 p-4 bg-amber-50 rounded-xl border border-amber-200">
          <HiOutlineExclamationTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">{t("reservation.expiredExplanation")}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="اطلاعات رزرو">
          <dl className="space-y-3 text-sm">
            {res.user_display_name && (
              <Row label="کاربر" value={res.user_display_name} />
            )}
            {res.place_name && (
              <Row label={t("reservation.place")} value={res.place_name} />
            )}
            <Row label={t("reservation.checkIn")} value={formatShamsi(res.check_in_date)} />
            <Row label={t("reservation.checkOut")} value={formatShamsi(res.check_out_date)} />
            <Row label={t("reservation.nights")} value={String(res.nights)} />
            <Row label="VIP" value={res.is_vip ? "بله" : "خیر"} />
            <Row label={t("reservation.deadline")} value={formatShamsiDateTime(res.admin_deadline_at)} />
            <Row label="تاریخ ثبت" value={formatShamsiDateTime(res.created_at)} />
            {res.reviewed_at && (
              <Row label={t("reservation.reviewedAt")} value={formatShamsiDateTime(res.reviewed_at)} />
            )}
          </dl>
        </Card>

        <Card title="اطلاعات مالی">
          <dl className="space-y-3 text-sm">
            <Row label={t("reservation.totalPrice")} value={formatPrice(res.total_price)} />
            <Row
              label={t("reservation.discountPercent")}
              value={
                res.discount_percent > 0 ? (
                  <span className="text-emerald-600 font-medium">{res.discount_percent}%</span>
                ) : (
                  "-"
                )
              }
            />
            <Row
              label={t("reservation.finalPrice")}
              value={
                <span className="text-lg font-bold text-primary-600">
                  {formatPrice(res.final_price)}
                </span>
              }
            />
            {res.user_plan_eligibility_id && (
              <div className="flex items-center gap-2 p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg mt-1">
                <HiOutlineSparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-sm font-medium text-emerald-800">{t("plan.specialPlanUsed")}</span>
                <span className="text-xs text-emerald-600 mr-auto">{t("reservation.finalPrice")}: {t("common.free") || "رایگان"}</span>
              </div>
            )}
          </dl>
        </Card>

        <Card title={t("reservation.guests")} className="lg:col-span-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {res.guests.map((g) => (
              <div
                key={g.id}
                className="p-3 bg-slate-50 rounded-lg flex items-center justify-between"
              >
                <div>
                  <span className="text-sm font-medium text-slate-700">
                    {guestTypeLabel(g.person_type)}
                  </span>
                  {g.name && <p className="text-xs text-slate-500">{g.name}</p>}
                </div>
                {g.is_extra && (
                  <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                    +{formatPrice(g.extra_charge)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3">
        {res.status === "PENDING" && isAdmin && (
          <>
            <Button
              variant="danger"
              onClick={() => {
                if (confirm("آیا مطمئن هستید؟")) rejectMutation.mutate();
              }}
              loading={rejectMutation.isPending}
              icon={<HiOutlineXCircle className="w-4 h-4" />}
              className="w-full sm:w-auto"
            >
              {t("reservation.reject")}
            </Button>
            {res.user_plan_eligibility_id && (
              <Button
                variant="outline"
                onClick={() => {
                  if (confirm(t("plan.removePlanConfirm"))) approveRemovePlanMutation.mutate();
                }}
                loading={approveRemovePlanMutation.isPending}
                icon={<HiOutlineNoSymbol className="w-4 h-4" />}
                className="w-full sm:w-auto"
              >
                {t("plan.removePlan")}
              </Button>
            )}
            <Button
              onClick={() => approveMutation.mutate()}
              loading={approveMutation.isPending}
              icon={<HiOutlineCheckCircle className="w-4 h-4" />}
              className="w-full sm:w-auto"
            >
              {t("reservation.approve")}
            </Button>
          </>
        )}
        {res.status === "PENDING" && res.user_id === userId && (
          <Button
            variant="outline"
            onClick={() => {
              if (confirm("آیا از لغو این رزرو مطمئن هستید؟")) cancelMutation.mutate();
            }}
            loading={cancelMutation.isPending}
            icon={<HiOutlineNoSymbol className="w-4 h-4" />}
            className="w-full sm:w-auto"
          >
            {t("reservation.cancelReservation")}
          </Button>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-slate-800 font-medium">{value}</dd>
    </div>
  );
}
