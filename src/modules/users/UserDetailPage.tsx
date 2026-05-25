import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { t } from "@/i18n";
import { getUser, addChild, assignRoles, deactivateUser } from "@/api/users";
import { listUserEligibility } from "@/api/accommodation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ActiveBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { ShamsiDatePicker } from "@/components/ui/ShamsiDatePicker";
import { formatShamsi } from "@/lib/date";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  HiOutlineArrowRight,
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineNoSymbol,
} from "react-icons/hi2";

export function UserDetailPage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [childModal, setChildModal] = useState(false);
  const [childName, setChildName] = useState("");
  const [childBirth, setChildBirth] = useState("");

  const { data: user, isLoading } = useQuery({
    queryKey: ["user", userId],
    queryFn: () => getUser(Number(userId)).then((r) => r.data),
    enabled: !!userId,
  });

  const { data: eligibility } = useQuery({
    queryKey: ["user-eligibility", userId],
    queryFn: () => listUserEligibility(Number(userId)).then((r) => r.data),
    enabled: !!userId,
  });

  const addChildMutation = useMutation({
    mutationFn: () => addChild(Number(userId), { first_name: childName || undefined, birth_date: childBirth }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["user", userId] });
      setChildModal(false);
      setChildName("");
      setChildBirth("");
      toast.success("فرزند اضافه شد");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در افزودن فرزند")),
  });

  const deactivateMutation = useMutation({
    mutationFn: () => deactivateUser(Number(userId)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["users"] });
      toast.success("کاربر غیرفعال شد");
      navigate("/users");
    },
  });

  if (isLoading || !user) {
    return <p className="text-slate-400 text-sm py-8">{t("common.loading")}</p>;
  }

  const p = user.profile;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate("/users")}>
          <HiOutlineArrowRight className="w-4 h-4" />
          {t("common.back")}
        </Button>
        <h1 className="text-xl font-bold text-slate-800">{t("user.userDetail")}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="اطلاعات حساب">
          <dl className="space-y-3 text-sm">
            <Row label={t("user.username")} value={<span dir="ltr">{user.username}</span>} />
            <Row label={t("user.organization")} value={user.org_name || "-"} />
            <Row label={t("user.authMethod")} value={user.auth_method} />
            <Row label={t("user.phoneNumber")} value={user.phone_number || "-"} />
            <Row label={t("common.status")} value={<ActiveBadge active={user.is_active} />} />
            <Row label={t("user.roles")} value={user.roles.map((r) => t(`role.${r}`)).join("، ") || "-"} />
          </dl>
        </Card>

        <Card
          title="اطلاعات شخصی"
          action={
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/users/${user.id}/edit`)}
              icon={<HiOutlinePencilSquare className="w-4 h-4" />}
            >
              {t("common.edit")}
            </Button>
          }
        >
          {p ? (
            <dl className="space-y-3 text-sm">
              <Row label={t("user.firstName")} value={p.first_name} />
              <Row label={t("user.lastName")} value={p.last_name} />
              <Row label={t("user.nationalId")} value={p.national_id || "-"} />
              <Row label={t("user.birthDate")} value={p.birth_date ? formatShamsi(p.birth_date) : "-"} />
              <Row label={t("user.grade")} value={p.grade || "-"} />
              <Row label={t("user.maritalStatus")} value={t(`user.${p.marital_status.toLowerCase()}`)} />
              {p.marital_status === "MARRIED" && (
                <>
                  <Row label={t("user.marriageDate")} value={p.marriage_date ? formatShamsi(p.marriage_date) : "-"} />
                  <Row label={t("user.spouseFirstName")} value={p.spouse_first_name || "-"} />
                  <Row label={t("user.spouseLastName")} value={p.spouse_last_name || "-"} />
                </>
              )}
              <Row label={t("user.numberOfChildren")} value={String(p.number_of_children)} />
            </dl>
          ) : (
            <p className="text-sm text-slate-400">پروفایلی ثبت نشده</p>
          )}
        </Card>

        <Card
          title={t("user.children")}
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setChildModal(true)}
              icon={<HiOutlinePlus className="w-4 h-4" />}
            >
              {t("user.addChild")}
            </Button>
          }
        >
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

        <Card title={t("plan.userEligibility")}>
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
      </div>

      {user.is_active && (
        <div className="flex justify-end">
          <Button
            variant="danger"
            onClick={() => {
              if (confirm("آیا از غیرفعال‌سازی این کاربر مطمئن هستید؟")) {
                deactivateMutation.mutate();
              }
            }}
            icon={<HiOutlineNoSymbol className="w-4 h-4" />}
          >
            {t("user.deactivate")}
          </Button>
        </div>
      )}

      <Modal open={childModal} onClose={() => setChildModal(false)} title={t("user.addChild")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addChildMutation.mutate();
          }}
          className="space-y-4"
        >
          <Input
            label={t("user.childName")}
            value={childName}
            onChange={(e) => setChildName(e.target.value)}
          />
          <ShamsiDatePicker
            label={t("user.childBirthDate")}
            value={childBirth}
            onChange={setChildBirth}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" type="button" onClick={() => setChildModal(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" loading={addChildMutation.isPending}>
              {t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>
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
