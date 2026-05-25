import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { t } from "@/i18n";
import { createUser, getUser, updateUser, listOrgs } from "@/api/users";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ShamsiDatePicker } from "@/components/ui/ShamsiDatePicker";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/lib/api-error";
import { HiOutlineArrowRight } from "react-icons/hi2";

export function UserFormPage() {
  const { userId } = useParams();
  const isEdit = !!userId;
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [form, setForm] = useState({
    org_id: "",
    username: "",
    password: "",
    phone_number: "",
    auth_method: "PASSWORD",
    first_name: "",
    last_name: "",
    national_id: "",
    birth_date: "",
    marital_status: "SINGLE",
    marriage_date: "",
    spouse_first_name: "",
    spouse_last_name: "",
    grade: "",
  });

  const { data: orgs } = useQuery({
    queryKey: ["orgs-all"],
    queryFn: () => listOrgs({ page: 1, page_size: 100 }).then((r) => r.data),
  });

  const { data: existingUser } = useQuery({
    queryKey: ["user", userId],
    queryFn: () => getUser(Number(userId)).then((r) => r.data),
    enabled: isEdit,
  });

  useEffect(() => {
    if (existingUser) {
      const p = existingUser.profile;
      setForm({
        org_id: String(existingUser.org_id),
        username: existingUser.username,
        password: "",
        phone_number: existingUser.phone_number || "",
        auth_method: existingUser.auth_method,
        first_name: p?.first_name || "",
        last_name: p?.last_name || "",
        national_id: p?.national_id || "",
        birth_date: p?.birth_date || "",
        marital_status: p?.marital_status || "SINGLE",
        marriage_date: p?.marriage_date || "",
        spouse_first_name: p?.spouse_first_name || "",
        spouse_last_name: p?.spouse_last_name || "",
        grade: p?.grade || "",
      });
    }
  }, [existingUser]);

  const mutation = useMutation({
    mutationFn: () => {
      if (isEdit) {
        return updateUser(Number(userId), {
          phone_number: form.phone_number || undefined,
          auth_method: form.auth_method,
          profile: {
            first_name: form.first_name,
            last_name: form.last_name,
            national_id: form.national_id || undefined,
            birth_date: form.birth_date || undefined,
            marital_status: form.marital_status,
            marriage_date: form.marital_status === "MARRIED" ? form.marriage_date || undefined : undefined,
            spouse_first_name: form.marital_status === "MARRIED" ? form.spouse_first_name || undefined : undefined,
            spouse_last_name: form.marital_status === "MARRIED" ? form.spouse_last_name || undefined : undefined,
            grade: form.grade || undefined,
          },
        });
      }
      return createUser({
        org_id: Number(form.org_id),
        username: form.username,
        password: form.password || undefined,
        phone_number: form.phone_number || undefined,
        auth_method: form.auth_method,
        profile: {
          first_name: form.first_name,
          last_name: form.last_name,
          national_id: form.national_id || undefined,
          birth_date: form.birth_date || undefined,
          marital_status: form.marital_status,
          marriage_date: form.marital_status === "MARRIED" ? form.marriage_date || undefined : undefined,
          spouse_first_name: form.marital_status === "MARRIED" ? form.spouse_first_name || undefined : undefined,
          spouse_last_name: form.marital_status === "MARRIED" ? form.spouse_last_name || undefined : undefined,
          grade: form.grade || undefined,
        },
      });
    },
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["users"] });
      toast.success(isEdit ? "کاربر ویرایش شد" : "کاربر ایجاد شد");
      navigate(`/users/${res.data.id}`);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ذخیره کاربر")),
  });

  function update(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <HiOutlineArrowRight className="w-4 h-4" />
          {t("common.back")}
        </Button>
        <h1 className="text-xl font-bold text-slate-800">
          {isEdit ? t("user.editUser") : t("user.createUser")}
        </h1>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate();
        }}
        className="space-y-6"
      >
        <Card title="اطلاعات حساب">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {!isEdit && (
              <Select
                label={t("user.organization")}
                value={form.org_id}
                onChange={(e) => update("org_id", e.target.value)}
                options={(orgs?.items || []).map((o) => ({ value: String(o.id), label: o.name }))}
                placeholder="انتخاب سازمان"
                required
              />
            )}
            <Input
              label={t("user.username")}
              value={form.username}
              onChange={(e) => update("username", e.target.value)}
              disabled={isEdit}
              dir="ltr"
              required
            />
            {!isEdit && (
              <Input
                label={t("auth.password")}
                type="password"
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                dir="ltr"
              />
            )}
            <Input
              label={t("user.phoneNumber")}
              value={form.phone_number}
              onChange={(e) => update("phone_number", e.target.value)}
              dir="ltr"
            />
            <Select
              label={t("user.authMethod")}
              value={form.auth_method}
              onChange={(e) => update("auth_method", e.target.value)}
              options={[
                { value: "PASSWORD", label: "رمز عبور" },
                { value: "OTP", label: "رمز یکبار مصرف" },
                { value: "BOTH", label: "هر دو" },
              ]}
            />
          </div>
        </Card>

        <Card title="اطلاعات شخصی">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={t("user.firstName")}
              value={form.first_name}
              onChange={(e) => update("first_name", e.target.value)}
              required
            />
            <Input
              label={t("user.lastName")}
              value={form.last_name}
              onChange={(e) => update("last_name", e.target.value)}
              required
            />
            <Input
              label={t("user.nationalId")}
              value={form.national_id}
              onChange={(e) => update("national_id", e.target.value)}
              dir="ltr"
            />
            <ShamsiDatePicker
              label={t("user.birthDate")}
              value={form.birth_date}
              onChange={(v) => update("birth_date", v)}
            />
            <Input
              label={t("user.grade")}
              value={form.grade}
              onChange={(e) => update("grade", e.target.value)}
            />
            <Select
              label={t("user.maritalStatus")}
              value={form.marital_status}
              onChange={(e) => update("marital_status", e.target.value)}
              options={[
                { value: "SINGLE", label: t("user.single") },
                { value: "MARRIED", label: t("user.married") },
              ]}
            />
            {form.marital_status === "MARRIED" && (
              <>
                <ShamsiDatePicker
                  label={t("user.marriageDate")}
                  value={form.marriage_date}
                  onChange={(v) => update("marriage_date", v)}
                  required
                />
                <Input
                  label={t("user.spouseFirstName")}
                  value={form.spouse_first_name}
                  onChange={(e) => update("spouse_first_name", e.target.value)}
                  required
                />
                <Input
                  label={t("user.spouseLastName")}
                  value={form.spouse_last_name}
                  onChange={(e) => update("spouse_last_name", e.target.value)}
                  required
                />
              </>
            )}
          </div>
        </Card>

        <div className="flex justify-end gap-3">
          <Button variant="ghost" type="button" onClick={() => navigate(-1)}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            {t("common.save")}
          </Button>
        </div>
      </form>
    </div>
  );
}
