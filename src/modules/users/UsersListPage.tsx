import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { t } from "@/i18n";
import { listUsers, listOrgs } from "@/api/users";
import { Table, type SortState } from "@/components/ui/Table";
import { Pagination } from "@/components/ui/Pagination";
import { Button } from "@/components/ui/Button";
import { ActiveBadge } from "@/components/ui/Badge";
import { useAuthStore } from "@/stores/auth";
import type { UserListItem } from "@/types/api";
import { HiOutlinePlus, HiOutlineMagnifyingGlass } from "react-icons/hi2";

export function UsersListPage() {
  const navigate = useNavigate();
  const { isSuperAdmin } = useAuthStore();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [orgFilter, setOrgFilter] = useState<string>("");
  const [sort, setSort] = useState<SortState>({ key: "id", dir: "asc" });

  const { data: orgsData } = useQuery({
    queryKey: ["orgs-all"],
    queryFn: () => listOrgs({ page: 1, page_size: 100 }).then((r) => r.data),
    enabled: isSuperAdmin,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["users", page, search, orgFilter, sort],
    queryFn: () =>
      listUsers({
        page,
        page_size: 20,
        search: search || undefined,
        org_id: orgFilter ? Number(orgFilter) : undefined,
        sort_by: sort.key,
        sort_dir: sort.dir,
      }).then((r) => r.data),
  });

  const columns = [
    {
      key: "id",
      header: "#",
      render: (u: UserListItem) => <span className="text-slate-400 font-mono text-xs">{u.id}</span>,
      className: "w-14",
      sortable: true,
    },
    {
      key: "name",
      header: t("user.firstName") + " " + t("user.lastName"),
      render: (u: UserListItem) => (
        <span className="font-medium text-slate-800">
          {[u.first_name, u.last_name].filter(Boolean).join(" ") || "-"}
        </span>
      ),
    },
    {
      key: "username",
      header: t("user.username"),
      render: (u: UserListItem) => <span dir="ltr" className="text-slate-600">{u.username}</span>,
      sortable: true,
    },
    {
      key: "org_name",
      header: t("user.organization"),
      render: (u: UserListItem) => (
        <span className="text-slate-600">{u.org_name || "-"}</span>
      ),
    },
    {
      key: "national_id",
      header: t("user.nationalId"),
      render: (u: UserListItem) => (
        <span dir="ltr" className="text-slate-500 font-mono text-xs">{u.national_id || "-"}</span>
      ),
    },
    {
      key: "is_active",
      header: t("common.status"),
      render: (u: UserListItem) => <ActiveBadge active={u.is_active} />,
      sortable: true,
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
      {isSuperAdmin && orgsData && (
        <select
          value={orgFilter}
          onChange={(e) => { setOrgFilter(e.target.value); setPage(1); }}
          className="h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:bg-white transition-colors"
        >
          <option value="">{t("common.all")} {t("org.title")}</option>
          {orgsData.items.map((o) => (
            <option key={o.id} value={o.id}>{o.name}</option>
          ))}
        </select>
      )}
      <Button
        size="sm"
        onClick={() => navigate("/users/new")}
        icon={<HiOutlinePlus className="w-4 h-4" />}
      >
        {t("user.createUser")}
      </Button>
    </>
  );

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-800">{t("user.title")}</h1>

      <Table
        columns={columns}
        data={data?.items || []}
        keyExtractor={(u) => u.id}
        loading={isLoading}
        onRowClick={(u) => navigate(`/users/${u.id}`)}
        sort={sort}
        onSortChange={(s) => { setSort(s); setPage(1); }}
        toolbar={toolbar}
      />

      {data && (
        <Pagination
          page={data.page}
          totalPages={data.total_pages}
          onPageChange={setPage}
          total={data.total}
        />
      )}
    </div>
  );
}
