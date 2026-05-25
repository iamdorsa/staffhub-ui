import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { t } from "@/i18n";
import { listAllReservations, listPlaces, reviewReservation, exportReservations } from "@/api/accommodation";
import { Table, type SortState } from "@/components/ui/Table";
import { Pagination } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/Badge";
import { ShamsiDatePicker } from "@/components/ui/ShamsiDatePicker";
import { formatShamsi, formatPrice } from "@/lib/date";
import type { Reservation } from "@/types/api";
import { HiOutlineCheckCircle, HiOutlineXCircle, HiOutlineMagnifyingGlass, HiOutlineFunnel, HiOutlineArrowDownTray, HiOutlineSparkles, HiOutlineChevronDown, HiOutlineChevronUp } from "react-icons/hi2";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/lib/api-error";

const statusOptions = [
  { value: "", label: "همه" },
  { value: "PENDING", label: "در انتظار" },
  { value: "APPROVED", label: "تایید شده" },
  { value: "REJECTED", label: "رد شده" },
  { value: "EXPIRED", label: "منقضی" },
  { value: "CANCELLED", label: "لغو شده" },
];

export function AllReservationsPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortState>({ key: "created_at", dir: "desc" });
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [placeFilter, setPlaceFilter] = useState<number | undefined>(undefined);
  const [showFilters, setShowFilters] = useState(false);
  const [exporting, setExporting] = useState(false);

  const { data: placesData } = useQuery({
    queryKey: ["places-all-export"],
    queryFn: () => listPlaces({ page: 1, page_size: 100 }).then((r) => r.data),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["all-reservations", page, statusFilter, search, sort, fromDate, toDate, placeFilter],
    queryFn: () =>
      listAllReservations({
        page,
        page_size: 20,
        status: statusFilter || undefined,
        search: search || undefined,
        sort_by: sort.key,
        sort_dir: sort.dir,
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
        place_id: placeFilter,
      }).then((r) => r.data),
  });

  async function handleExport() {
    setExporting(true);
    try {
      const res = await exportReservations({
        status: statusFilter || undefined,
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
        search: search || undefined,
        place_id: placeFilter,
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = "reservations.xlsx";
      a.click();
      URL.revokeObjectURL(url);
      toast.success(t("plan.exportExcel") + " — " + t("common.confirm"));
    } catch (err) {
      toast.error(getApiErrorMessage(err as Error, "خطا در دریافت فایل"));
    } finally {
      setExporting(false);
    }
  }

  const approveMutation = useMutation({
    mutationFn: (id: number) => reviewReservation(id, "APPROVE"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["all-reservations"] });
      toast.success("رزرو تایید شد");
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const rejectMutation = useMutation({
    mutationFn: (id: number) => reviewReservation(id, "REJECT"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["all-reservations"] });
      toast.success("رزرو رد شد");
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const columns = [
    {
      key: "id",
      header: "#",
      render: (r: Reservation) => <span className="text-slate-400 font-mono text-xs">{r.id}</span>,
      className: "w-14",
      sortable: true,
    },
    {
      key: "user",
      header: "کاربر",
      render: (r: Reservation) => (
        <span className="font-medium text-slate-800">{r.user_display_name || `#${r.user_id}`}</span>
      ),
    },
    {
      key: "place",
      header: t("reservation.place"),
      render: (r: Reservation) => r.place_name || `#${r.place_id}`,
    },
    {
      key: "check_in_date",
      header: t("reservation.checkIn"),
      render: (r: Reservation) => <span className="whitespace-nowrap">{formatShamsi(r.check_in_date)}</span>,
      sortable: true,
    },
    {
      key: "check_out_date",
      header: t("reservation.checkOut"),
      render: (r: Reservation) => <span className="whitespace-nowrap">{formatShamsi(r.check_out_date)}</span>,
      sortable: true,
    },
    {
      key: "nights",
      header: t("reservation.nights"),
      render: (r: Reservation) => <span className="text-center block">{r.nights}</span>,
      className: "w-16",
      sortable: true,
    },
    {
      key: "final_price",
      header: t("reservation.finalPrice"),
      render: (r: Reservation) => <span className="font-medium whitespace-nowrap">{formatPrice(r.final_price)}</span>,
      sortable: true,
    },
    {
      key: "vip",
      header: "VIP",
      render: (r: Reservation) =>
        r.is_vip ? (
          <span className="inline-flex items-center gap-0.5 bg-amber-50 text-amber-700 text-[10px] font-bold px-1.5 py-0.5 rounded border border-amber-200">
            VIP
          </span>
        ) : (
          <span className="text-slate-300">-</span>
        ),
      className: "w-14",
    },
    {
      key: "plan",
      header: "",
      render: (r: Reservation) =>
        r.user_plan_eligibility_id ? (
          <span className="inline-flex items-center gap-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold px-1.5 py-0.5 rounded border border-emerald-200" title={t("plan.specialPlanUsed")}>
            <HiOutlineSparkles className="w-3 h-3" />
          </span>
        ) : null,
      className: "w-10",
    },
    {
      key: "status",
      header: t("common.status"),
      render: (r: Reservation) => <StatusBadge status={r.status} />,
      sortable: true,
    },
    {
      key: "actions",
      header: "",
      render: (r: Reservation) =>
        r.status === "PENDING" ? (
          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => approveMutation.mutate(r.id)}
              disabled={approveMutation.isPending}
              className="p-1.5 text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors"
              title={t("reservation.approve")}
            >
              <HiOutlineCheckCircle className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                if (confirm("آیا مطمئن هستید؟")) rejectMutation.mutate(r.id);
              }}
              disabled={rejectMutation.isPending}
              className="p-1.5 text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
              title={t("reservation.reject")}
            >
              <HiOutlineXCircle className="w-4 h-4" />
            </button>
          </div>
        ) : null,
      className: "w-20",
    },
  ];

  const hasActiveFilters = fromDate || toDate || placeFilter;

  const toolbar = (
    <div className="flex flex-col gap-3 w-full">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <HiOutlineMagnifyingGlass className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="جستجوی کاربر یا اقامتگاه..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full h-9 pr-9 pl-3 rounded-lg border border-slate-200 bg-slate-50 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:bg-white transition-colors"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          className={`h-9 px-3 rounded-lg border text-sm font-medium flex items-center gap-1.5 transition-colors ${
            hasActiveFilters
              ? "border-primary-300 bg-primary-50 text-primary-700"
              : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
          }`}
        >
          <HiOutlineFunnel className="w-4 h-4" />
          <span className="hidden sm:inline">{t("common.filter")}</span>
          {showFilters ? <HiOutlineChevronUp className="w-3 h-3" /> : <HiOutlineChevronDown className="w-3 h-3" />}
        </button>
        <button
          type="button"
          onClick={handleExport}
          disabled={exporting}
          className="h-9 px-3 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 text-sm font-medium flex items-center gap-1.5 hover:bg-emerald-100 transition-colors disabled:opacity-50"
        >
          {exporting ? (
            <span className="inline-block w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          ) : (
            <HiOutlineArrowDownTray className="w-4 h-4" />
          )}
          <span className="hidden sm:inline">{t("plan.exportExcel")}</span>
        </button>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {statusOptions.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => {
              setStatusFilter(opt.value);
              setPage(1);
            }}
            className={`h-7 px-2.5 rounded-md text-xs font-medium transition-colors ${
              statusFilter === opt.value
                ? "bg-primary-500 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {showFilters && (
        <div className="flex flex-wrap items-end gap-3 pt-2 border-t border-slate-100">
          <div className="w-full sm:w-auto sm:min-w-[180px]">
            <label className="block text-xs text-slate-500 mb-1">{t("reservation.place")}</label>
            <select
              value={placeFilter ?? ""}
              onChange={(e) => { setPlaceFilter(e.target.value ? Number(e.target.value) : undefined); setPage(1); }}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:bg-white transition-colors"
            >
              <option value="">همه اقامتگاه‌ها</option>
              {placesData?.items?.map((p) => (
                <option key={p.id} value={p.id}>{p.city} - {p.name}</option>
              ))}
            </select>
          </div>
          <ShamsiDatePicker
            label={t("plan.fromDate")}
            value={fromDate}
            onChange={(v) => { setFromDate(v); setPage(1); }}
            className="w-full sm:w-auto sm:min-w-[160px]"
          />
          <ShamsiDatePicker
            label={t("plan.toDate")}
            value={toDate}
            onChange={(v) => { setToDate(v); setPage(1); }}
            className="w-full sm:w-auto sm:min-w-[160px]"
          />
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => { setFromDate(""); setToDate(""); setPlaceFilter(undefined); setPage(1); }}
              className="h-10 px-3 rounded-lg text-xs text-red-500 hover:bg-red-50 transition-colors"
            >
              {t("common.delete")} {t("common.filter")}
            </button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-800">{t("reservation.allTitle")}</h1>

      <Table
        columns={columns}
        data={data?.items || []}
        keyExtractor={(r) => r.id}
        loading={isLoading}
        onRowClick={(r) => navigate(`/reservations/${r.id}`)}
        sort={sort}
        onSortChange={(s) => { setSort(s); setPage(1); }}
        toolbar={toolbar}
      />

      {data && <Pagination page={data.page} totalPages={data.total_pages} onPageChange={setPage} total={data.total} />}
    </div>
  );
}
