import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { t } from "@/i18n";
import {
  listMyPlanRequests,
  listAllPlanRequests,
  createPlanRequest,
  reviewPlanRequest,
  listPlaces,
  listRoomTypes,
} from "@/api/accommodation";
import { useAuthStore } from "@/stores/auth";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Pagination } from "@/components/ui/Pagination";
import { ShamsiDatePicker } from "@/components/ui/ShamsiDatePicker";
import { formatShamsi } from "@/lib/date";
import type { SpecialPlanRequest } from "@/types/api";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  HiOutlinePlus,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineClock,
  HiOutlineMapPin,
  HiOutlineCalendarDays,
  HiOutlineChatBubbleBottomCenterText,
  HiOutlineEye,
} from "react-icons/hi2";

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  PENDING: {
    label: "plan.pending",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    icon: <HiOutlineClock className="w-4 h-4" />,
  },
  APPROVED: {
    label: "plan.approved",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: <HiOutlineCheckCircle className="w-4 h-4" />,
  },
  REJECTED: {
    label: "plan.rejected",
    color: "bg-red-50 text-red-700 border-red-200",
    icon: <HiOutlineXCircle className="w-4 h-4" />,
  },
};

function StatusBadge({ status }: { status: string }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${config.color}`}>
      {config.icon}
      {t(config.label)}
    </span>
  );
}

function PlanTypeBadge({ type }: { type: string }) {
  return (
    <span className="text-xs font-medium bg-primary-50 text-primary-700 px-2.5 py-1 rounded-full">
      {type === "NEW_MARRIAGE" ? t("plan.newMarriage") : t("plan.newChild")}
    </span>
  );
}

function RequestCard({
  req,
  isAdmin,
  onReview,
  onViewReservation,
}: {
  req: SpecialPlanRequest;
  isAdmin: boolean;
  onReview: () => void;
  onViewReservation: () => void;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <PlanTypeBadge type={req.plan_type} />
          <StatusBadge status={req.status} />
        </div>
        <span className="text-xs text-slate-400">{formatShamsi(req.created_at)}</span>
      </div>

      {isAdmin && req.user_display_name && (
        <p className="text-sm font-medium text-slate-700 mb-2">{req.user_display_name}</p>
      )}

      {req.status === "APPROVED" && req.place_name && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 mb-2">
          <span className="flex items-center gap-1">
            <HiOutlineMapPin className="w-4 h-4 text-slate-400" />
            {req.place_name}
          </span>
          {req.room_type_label && (
            <span className="text-xs text-slate-400">{req.room_type_label}</span>
          )}
          {req.check_in_date && req.check_out_date && (
            <span className="flex items-center gap-1">
              <HiOutlineCalendarDays className="w-4 h-4 text-slate-400" />
              {formatShamsi(req.check_in_date)} - {formatShamsi(req.check_out_date)}
            </span>
          )}
        </div>
      )}

      {req.admin_note && (
        <div className="flex items-start gap-2 p-3 bg-slate-50 rounded-lg mt-2">
          <HiOutlineChatBubbleBottomCenterText className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <p className="text-sm text-slate-600">{req.admin_note}</p>
        </div>
      )}

      <div className="flex items-center gap-2 mt-3">
        {isAdmin && req.status === "PENDING" && (
          <Button size="sm" onClick={onReview}>
            {t("plan.reviewRequest")}
          </Button>
        )}
        {req.reservation_id && (
          <Button variant="ghost" size="sm" onClick={onViewReservation} icon={<HiOutlineEye className="w-4 h-4" />}>
            {t("plan.viewReservation")}
          </Button>
        )}
      </div>
    </div>
  );
}

export function PlanRequestsPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { isSuperAdmin, roles } = useAuthStore();
  const isAdmin = isSuperAdmin || roles.includes("ORG_ADMIN");

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [submitModal, setSubmitModal] = useState(false);
  const [planType, setPlanType] = useState("NEW_MARRIAGE");
  const [reviewModal, setReviewModal] = useState(false);
  const [reviewingReq, setReviewingReq] = useState<SpecialPlanRequest | null>(null);
  const [reviewForm, setReviewForm] = useState({
    place_id: "",
    room_type_id: "",
    check_in_date: "",
    check_out_date: "",
    admin_note: "",
  });

  const { data, isLoading } = useQuery({
    queryKey: isAdmin ? ["plan-requests-all", page, statusFilter] : ["plan-requests-mine", page],
    queryFn: () =>
      isAdmin
        ? listAllPlanRequests({ page, page_size: 20, status: statusFilter || undefined }).then((r) => r.data)
        : listMyPlanRequests({ page, page_size: 20 }).then((r) => r.data),
  });

  const { data: places } = useQuery({
    queryKey: ["places-all"],
    queryFn: () => listPlaces({ page: 1, page_size: 100 }).then((r) => r.data),
    enabled: isAdmin,
  });

  const { data: roomTypes } = useQuery({
    queryKey: ["room-types"],
    queryFn: () => listRoomTypes().then((r) => r.data),
    enabled: isAdmin,
  });

  const submitMutation = useMutation({
    mutationFn: () => createPlanRequest({ plan_type: planType }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["plan-requests-mine"] });
      setSubmitModal(false);
      toast.success(t("plan.requestSubmitted"));
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا")),
  });

  const approveMutation = useMutation({
    mutationFn: () =>
      reviewPlanRequest(reviewingReq!.id, {
        action: "APPROVE",
        place_id: Number(reviewForm.place_id),
        room_type_id: reviewForm.room_type_id ? Number(reviewForm.room_type_id) : undefined,
        check_in_date: reviewForm.check_in_date,
        check_out_date: reviewForm.check_out_date,
        admin_note: reviewForm.admin_note || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["plan-requests-all"] });
      setReviewModal(false);
      setReviewingReq(null);
      toast.success(t("plan.requestApproved"));
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا")),
  });

  const rejectMutation = useMutation({
    mutationFn: () =>
      reviewPlanRequest(reviewingReq!.id, {
        action: "REJECT",
        admin_note: reviewForm.admin_note || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["plan-requests-all"] });
      setReviewModal(false);
      setReviewingReq(null);
      toast.success(t("plan.requestRejected"));
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا")),
  });

  function openReview(req: SpecialPlanRequest) {
    setReviewingReq(req);
    setReviewForm({ place_id: "", room_type_id: "", check_in_date: "", check_out_date: "", admin_note: "" });
    setReviewModal(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
            {isAdmin ? t("plan.allRequests") : t("plan.myRequests")}
          </h1>
          {!isAdmin && (
            <p className="text-sm text-slate-500 mt-1">{t("plan.submitRequestDesc")}</p>
          )}
        </div>
        {!isAdmin && (
          <Button
            onClick={() => setSubmitModal(true)}
            icon={<HiOutlinePlus className="w-4 h-4" />}
            className="w-full sm:w-auto"
          >
            {t("plan.submitRequest")}
          </Button>
        )}
      </div>

      {isAdmin && (
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 -mb-1">
          {[
            { value: "", label: t("common.all") },
            { value: "PENDING", label: t("plan.pending") },
            { value: "APPROVED", label: t("plan.approved") },
            { value: "REJECTED", label: t("plan.rejected") },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                setStatusFilter(opt.value);
                setPage(1);
              }}
              className={`shrink-0 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                statusFilter === opt.value
                  ? "bg-primary-500 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-slate-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : data && data.items.length > 0 ? (
        <div className="space-y-4">
          {data.items.map((req) => (
            <RequestCard
              key={req.id}
              req={req}
              isAdmin={isAdmin}
              onReview={() => openReview(req)}
              onViewReservation={() => navigate(`/reservations/${req.reservation_id}`)}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center">
          <HiOutlineClock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500">{t("plan.noRequests")}</p>
          {!isAdmin && (
            <Button variant="secondary" size="sm" className="mt-4" onClick={() => setSubmitModal(true)}>
              {t("plan.submitRequest")}
            </Button>
          )}
        </div>
      )}

      {data && data.total_pages > 1 && (
        <Pagination page={data.page} totalPages={data.total_pages} onPageChange={setPage} />
      )}

      {/* Submit Request Modal */}
      <Modal open={submitModal} onClose={() => setSubmitModal(false)} title={t("plan.submitRequest")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitMutation.mutate();
          }}
          className="space-y-4"
        >
          <p className="text-sm text-slate-500">{t("plan.submitRequestDesc")}</p>
          <Select
            label={t("plan.planType")}
            value={planType}
            onChange={(e) => setPlanType(e.target.value)}
            options={[
              { value: "NEW_MARRIAGE", label: t("plan.newMarriage") },
              { value: "NEW_CHILD", label: t("plan.newChild") },
            ]}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" type="button" onClick={() => setSubmitModal(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" loading={submitMutation.isPending}>
              {t("common.submit")}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Admin Review Modal */}
      <Modal
        open={reviewModal}
        onClose={() => setReviewModal(false)}
        title={t("plan.reviewRequest")}
      >
        {reviewingReq && (
          <div className="space-y-5">
            {/* Request info */}
            <div className="flex flex-wrap items-center gap-2 p-3 bg-slate-50 rounded-xl">
              <PlanTypeBadge type={reviewingReq.plan_type} />
              {reviewingReq.user_display_name && (
                <span className="text-sm font-medium text-slate-700">{reviewingReq.user_display_name}</span>
              )}
              <span className="text-xs text-slate-400">{formatShamsi(reviewingReq.created_at)}</span>
            </div>

            {/* Place & dates selection */}
            <div className="space-y-4">
              <p className="text-sm font-medium text-slate-700">{t("plan.selectPlaceAndDates")}</p>

              <Select
                label={t("reservation.place")}
                value={reviewForm.place_id}
                onChange={(e) => setReviewForm({ ...reviewForm, place_id: e.target.value })}
                options={(places?.items || []).filter((p) => p.is_active).map((p) => ({
                  value: String(p.id),
                  label: `${p.name} — ${p.city}`,
                }))}
                placeholder="انتخاب اقامتگاه"
              />

              <Select
                label={t("place.roomType")}
                value={reviewForm.room_type_id}
                onChange={(e) => setReviewForm({ ...reviewForm, room_type_id: e.target.value })}
                options={(roomTypes || []).map((rt) => ({
                  value: String(rt.id),
                  label: rt.label,
                }))}
                placeholder="انتخاب نوع اتاق"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ShamsiDatePicker
                  label={t("reservation.checkIn")}
                  value={reviewForm.check_in_date}
                  onChange={(v) => setReviewForm({ ...reviewForm, check_in_date: v })}
                  minDate={new Date()}
                />
                <ShamsiDatePicker
                  label={t("reservation.checkOut")}
                  value={reviewForm.check_out_date}
                  onChange={(v) => setReviewForm({ ...reviewForm, check_out_date: v })}
                  minDate={new Date()}
                />
              </div>

              <Input
                label={t("plan.adminNote")}
                value={reviewForm.admin_note}
                onChange={(e) => setReviewForm({ ...reviewForm, admin_note: e.target.value })}
                placeholder={t("plan.adminNotePlaceholder")}
              />
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2 pt-2 border-t border-slate-100">
              <Button
                variant="ghost"
                onClick={() => rejectMutation.mutate()}
                loading={rejectMutation.isPending}
                className="!text-red-600 hover:!bg-red-50"
              >
                <HiOutlineXCircle className="w-4 h-4" />
                {t("reservation.reject")}
              </Button>

              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setReviewModal(false)}>
                  {t("common.cancel")}
                </Button>
                <Button
                  onClick={() => approveMutation.mutate()}
                  loading={approveMutation.isPending}
                  disabled={!reviewForm.place_id || !reviewForm.check_in_date || !reviewForm.check_out_date}
                >
                  <HiOutlineCheckCircle className="w-4 h-4" />
                  {t("plan.approveAndCreateReservation")}
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
