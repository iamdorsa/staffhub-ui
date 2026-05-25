import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { t } from "@/i18n";
import { listOrgs, createOrg, updateOrg } from "@/api/users";
import { Table, type SortState } from "@/components/ui/Table";
import { Pagination } from "@/components/ui/Pagination";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { ActiveBadge } from "@/components/ui/Badge";
import { formatShamsi } from "@/lib/date";
import type { Organization } from "@/types/api";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/lib/api-error";
import { HiOutlinePlus, HiOutlinePencilSquare, HiOutlineMagnifyingGlass } from "react-icons/hi2";

export function OrgsListPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortState>({ key: "id", dir: "asc" });
  const [modal, setModal] = useState(false);
  const [editingOrg, setEditingOrg] = useState<Organization | null>(null);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["orgs", page, search, sort],
    queryFn: () => listOrgs({ page, page_size: 20, search: search || undefined, sort_by: sort.key, sort_dir: sort.dir }).then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: () => createOrg({ code, name }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orgs"] });
      closeModal();
      toast.success("سازمان ایجاد شد");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ایجاد سازمان")),
  });

  const updateMutation = useMutation({
    mutationFn: () => updateOrg(editingOrg!.id, { name }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orgs"] });
      closeModal();
      toast.success("سازمان ویرایش شد");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ویرایش سازمان")),
  });

  function openCreate() {
    setEditingOrg(null);
    setCode("");
    setName("");
    setModal(true);
  }

  function openEdit(org: Organization) {
    setEditingOrg(org);
    setCode(org.code);
    setName(org.name);
    setModal(true);
  }

  function closeModal() {
    setModal(false);
    setEditingOrg(null);
  }

  const columns = [
    {
      key: "id",
      header: "#",
      render: (o: Organization) => <span className="text-slate-400 font-mono text-xs">{o.id}</span>,
      className: "w-14",
      sortable: true,
    },
    {
      key: "code",
      header: t("org.code"),
      render: (o: Organization) => <span dir="ltr" className="font-mono text-xs text-slate-600">{o.code}</span>,
      sortable: true,
    },
    {
      key: "name",
      header: t("org.name"),
      render: (o: Organization) => <span className="font-medium text-slate-800">{o.name}</span>,
      sortable: true,
    },
    {
      key: "status",
      header: t("common.status"),
      render: (o: Organization) => <ActiveBadge active={o.is_active} />,
    },
    {
      key: "created_at",
      header: "تاریخ ایجاد",
      render: (o: Organization) => <span className="whitespace-nowrap text-slate-500">{formatShamsi(o.created_at)}</span>,
      sortable: true,
    },
    {
      key: "actions",
      header: "",
      render: (o: Organization) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openEdit(o);
          }}
          className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
          title={t("common.edit")}
        >
          <HiOutlinePencilSquare className="w-4 h-4" />
        </button>
      ),
      className: "w-14",
    },
  ];

  const toolbar = (
    <>
      <div className="relative flex-1 min-w-[180px] max-w-xs">
        <HiOutlineMagnifyingGlass className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder={t("common.search") + "..."}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full h-9 pr-9 pl-3 rounded-lg border border-slate-200 bg-slate-50 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:bg-white transition-colors"
        />
      </div>
      <Button
        size="sm"
        onClick={openCreate}
        icon={<HiOutlinePlus className="w-4 h-4" />}
      >
        {t("org.createOrg")}
      </Button>
    </>
  );

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-800">{t("org.title")}</h1>

      <Table
        columns={columns}
        data={data?.items || []}
        keyExtractor={(o) => o.id}
        loading={isLoading}
        sort={sort}
        onSortChange={(s) => { setSort(s); setPage(1); }}
        toolbar={toolbar}
      />

      {data && <Pagination page={data.page} totalPages={data.total_pages} onPageChange={setPage} total={data.total} />}

      <Modal
        open={modal}
        onClose={closeModal}
        title={editingOrg ? t("org.editOrg") : t("org.createOrg")}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            editingOrg ? updateMutation.mutate() : createMutation.mutate();
          }}
          className="space-y-4"
        >
          <Input
            label={t("org.code")}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={!!editingOrg}
            dir="ltr"
            required
          />
          <Input
            label={t("org.name")}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" type="button" onClick={closeModal}>
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              loading={createMutation.isPending || updateMutation.isPending}
            >
              {t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
