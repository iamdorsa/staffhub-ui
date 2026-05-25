import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { t } from "@/i18n";
import { listOrgs } from "@/api/users";
import { listOrgSpecialPlans, createOrgSpecialPlan, updateOrgSpecialPlan, listPlaces } from "@/api/accommodation";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { ShamsiDatePicker } from "@/components/ui/ShamsiDatePicker";
import { ActiveBadge } from "@/components/ui/Badge";
import { formatShamsi } from "@/lib/date";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  HiOutlinePlus,
  HiOutlineHeart,
  HiOutlineFaceSmile,
  HiOutlineCalendarDays,
  HiOutlineBuildingOffice2,
  HiOutlineChevronDown,
  HiOutlineChevronUp,
  HiOutlineMapPin,
} from "react-icons/hi2";
import type { OrgSpecialPlan } from "@/types/api";

const PLAN_TYPES = [
  {
    key: "NEW_MARRIAGE",
    icon: <HiOutlineHeart className="w-5 h-5" />,
    color: "text-rose-500 bg-rose-50 border-rose-200",
    activeColor: "bg-rose-500",
  },
  {
    key: "NEW_CHILD",
    icon: <HiOutlineFaceSmile className="w-5 h-5" />,
    color: "text-sky-500 bg-sky-50 border-sky-200",
    activeColor: "bg-sky-500",
  },
];

export function SpecialPlansPage() {
  const qc = useQueryClient();
  const [expandedOrg, setExpandedOrg] = useState<number | null>(null);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    org_id: "",
    plan_type: "NEW_MARRIAGE",
    eligible_from: "",
    eligible_until: "",
    place_ids: [] as number[],
  });

  const { data: orgs } = useQuery({
    queryKey: ["orgs-all"],
    queryFn: () => listOrgs({ page: 1, page_size: 100 }).then((r) => r.data),
  });

  const { data: placesData } = useQuery({
    queryKey: ["places-all-plans"],
    queryFn: () => listPlaces({ page: 1, page_size: 100 }).then((r) => r.data),
  });

  const orgIds = (orgs?.items || []).map((o) => o.id);
  const { data: allPlans } = useQuery({
    queryKey: ["all-special-plans", orgIds],
    queryFn: async () => {
      const results: Record<number, OrgSpecialPlan[]> = {};
      await Promise.all(
        orgIds.map(async (orgId) => {
          const res = await listOrgSpecialPlans(orgId);
          results[orgId] = res.data;
        }),
      );
      return results;
    },
    enabled: orgIds.length > 0,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createOrgSpecialPlan({
        org_id: Number(form.org_id),
        plan_type: form.plan_type,
        eligible_from: form.eligible_from,
        eligible_until: form.eligible_until,
        place_ids: form.place_ids,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["all-special-plans"] });
      setModal(false);
      toast.success(t("plan.planCreated"));
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ایجاد طرح")),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ planId, isActive }: { planId: number; isActive: boolean }) =>
      updateOrgSpecialPlan(planId, { is_active: !isActive }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["all-special-plans"] });
    },
  });

  const planMap = allPlans || {};

  const totalActive = Object.values(planMap)
    .flat()
    .filter((p) => p.is_active).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">{t("plan.title")}</h1>
          <p className="text-sm text-slate-500 mt-1">{t("plan.specialPlansDesc")}</p>
        </div>
        <Button
          onClick={() => {
            setForm({ org_id: "", plan_type: "NEW_MARRIAGE", eligible_from: "", eligible_until: "", place_ids: [] });
            setModal(true);
          }}
          icon={<HiOutlinePlus className="w-4 h-4" />}
          className="w-full sm:w-auto"
        >
          {t("plan.assignPlan")}
        </Button>
      </div>

      {/* Plan type summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {PLAN_TYPES.map((pt) => {
          const count = Object.values(planMap)
            .flat()
            .filter((p) => p.plan_type === pt.key && p.is_active).length;
          return (
            <div key={pt.key} className={`flex items-center gap-3 p-4 rounded-xl border ${pt.color}`}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/60 shrink-0">
                {pt.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold">{pt.key === "NEW_MARRIAGE" ? t("plan.newMarriage") : t("plan.newChild")}</h3>
                <p className="text-xs opacity-70 mt-0.5">
                  {count} {t("plan.activeOrgs")}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Per-org accordion */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
        {(orgs?.items || []).length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400">{t("common.noData")}</div>
        ) : (
          (orgs?.items || []).map((org) => {
            const plans = planMap[org.id] || [];
            const isOpen = expandedOrg === org.id;
            const activePlans = plans.filter((p) => p.is_active);

            return (
              <div key={org.id}>
                <button
                  type="button"
                  onClick={() => setExpandedOrg(isOpen ? null : org.id)}
                  className="w-full flex items-center gap-3 px-4 sm:px-5 py-3.5 hover:bg-slate-50 transition-colors text-right"
                >
                  <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                    <HiOutlineBuildingOffice2 className="w-4 h-4 text-slate-500" />
                  </div>
                  <div className="flex-1 min-w-0 text-right">
                    <span className="text-sm font-medium text-slate-800 block truncate">{org.name}</span>
                    <span className="text-xs text-slate-400">{org.code}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {activePlans.length > 0 ? (
                      <div className="flex items-center gap-1">
                        {activePlans.map((p) => {
                          const cfg = PLAN_TYPES.find((pt) => pt.key === p.plan_type);
                          return (
                            <span key={p.id} className={`w-2 h-2 rounded-full ${cfg?.activeColor || "bg-slate-300"}`} />
                          );
                        })}
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded">{t("plan.noActivePlan")}</span>
                    )}
                    {isOpen ? (
                      <HiOutlineChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <HiOutlineChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-4 pt-1">
                    {plans.length > 0 ? (
                      <div className="space-y-2">
                        {plans.map((plan) => {
                          const cfg = PLAN_TYPES.find((pt) => pt.key === plan.plan_type);
                          return (
                            <div
                              key={plan.id}
                              className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                                plan.is_active ? "border-slate-200 bg-white" : "border-slate-100 bg-slate-50 opacity-60"
                              }`}
                            >
                              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-50 shrink-0">
                                {cfg?.icon}
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className="text-sm font-medium text-slate-700">
                                  {plan.plan_type === "NEW_MARRIAGE" ? t("plan.newMarriage") : t("plan.newChild")}
                                </span>
                                <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                                  <HiOutlineCalendarDays className="w-3 h-3" />
                                  {formatShamsi(plan.eligible_from)} — {formatShamsi(plan.eligible_until)}
                                </div>
                                {plan.place_ids.length > 0 ? (
                                  <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                                    <HiOutlineMapPin className="w-3 h-3 shrink-0" />
                                    <span className="truncate">
                                      {plan.place_ids.map((pid) => {
                                        const p = placesData?.items?.find((pl) => pl.id === pid);
                                        return p ? `${p.city} - ${p.name}` : `#${pid}`;
                                      }).join("، ")}
                                    </span>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                                    <HiOutlineMapPin className="w-3 h-3 shrink-0" />
                                    <span>{t("plan.allPlaces")}</span>
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <ActiveBadge active={plan.is_active} />
                                <button
                                  type="button"
                                  onClick={() => toggleMutation.mutate({ planId: plan.id, isActive: plan.is_active })}
                                  disabled={toggleMutation.isPending}
                                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors disabled:opacity-60 ${
                                    plan.is_active ? "bg-primary-500" : "bg-slate-300"
                                  }`}
                                >
                                  <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
                                    plan.is_active ? "translate-x-0.5" : "translate-x-[18px]"
                                  }`} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 text-center py-4">{t("plan.noPlansForOrg")}</p>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-2 w-full"
                      onClick={() => {
                        setForm({ org_id: String(org.id), plan_type: "NEW_MARRIAGE", eligible_from: "", eligible_until: "", place_ids: [] });
                        setModal(true);
                      }}
                      icon={<HiOutlinePlus className="w-3.5 h-3.5" />}
                    >
                      {t("plan.assignPlan")}
                    </Button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t("plan.assignPlan")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <Select
            label={t("user.organization")}
            value={form.org_id}
            onChange={(e) => setForm({ ...form, org_id: e.target.value })}
            options={(orgs?.items || []).map((o) => ({ value: String(o.id), label: o.name }))}
            placeholder="انتخاب سازمان"
            required
          />
          <Select
            label={t("plan.planType")}
            value={form.plan_type}
            onChange={(e) => setForm({ ...form, plan_type: e.target.value })}
            options={[
              { value: "NEW_MARRIAGE", label: t("plan.newMarriage") },
              { value: "NEW_CHILD", label: t("plan.newChild") },
            ]}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ShamsiDatePicker
              label={t("plan.eligibleFrom")}
              value={form.eligible_from}
              onChange={(v) => setForm({ ...form, eligible_from: v })}
              required
            />
            <ShamsiDatePicker
              label={t("plan.eligibleUntil")}
              value={form.eligible_until}
              onChange={(v) => setForm({ ...form, eligible_until: v })}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600 mb-2 block">
              {t("plan.allowedPlaces")}
              <span className="text-xs text-slate-400 font-normal mr-1">({t("plan.emptyMeansAll")})</span>
            </label>
            <div className="max-h-48 overflow-y-auto rounded-lg border border-slate-200 divide-y divide-slate-100">
              {(placesData?.items || []).map((place) => (
                <label
                  key={place.id}
                  className="flex items-center gap-2.5 px-3 py-2 hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={form.place_ids.includes(place.id)}
                    onChange={(e) => {
                      setForm({
                        ...form,
                        place_ids: e.target.checked
                          ? [...form.place_ids, place.id]
                          : form.place_ids.filter((id) => id !== place.id),
                      });
                    }}
                    className="w-4 h-4 rounded border-slate-300 text-primary-500 focus:ring-primary-500"
                  />
                  <span className="text-sm text-slate-700">{place.city} - {place.name}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" type="button" onClick={() => setModal(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" loading={createMutation.isPending}>
              {t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
