import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { t } from "@/i18n";
import { listMyReservations, cancelReservation } from "@/api/accommodation";
import { Table, type SortState } from "@/components/ui/Table";
import { Pagination } from "@/components/ui/Pagination";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { formatShamsi, formatPrice } from "@/lib/date";
import type { Reservation } from "@/types/api";
import { HiOutlinePlus, HiOutlineNoSymbol, HiOutlineFunnel } from "react-icons/hi2";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/lib/api-error";

const statusOptions = [
  { value: "", label: "همه" },
  { value: "PENDING", label: "در انتظار" },
  { value: "APPROVED", label: "تایید شده" },
  { value: "REJECTED", label: "رد شده" },
  { value: "CANCELLED", label: "لغو شده" },
];

export function MyReservationsPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [sort, setSort] = useState<SortState>({ key: "created_at", dir: "desc" });

  const { data, isLoading } = useQuery({
    queryKey: ["my-reservations", page, statusFilter, sort],
    queryFn: () => listMyReservations({ page, page_size: 20, status: statusFilter || undefined, sort_by: sort.key, sort_dir: sort.dir }).then((r) => r.data),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => cancelReservation(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-reservations"] });
      toast.success("رزرو لغو شد");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در لغو رزرو")),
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
      key: "place",
      header: t("reservation.place"),
      render: (r: Reservation) => <span className="font-medium text-slate-800">{r.place_name || `#${r.place_id}`}</span>,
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
      key: "discount",
      header: t("reservation.discountPercent"),
      render: (r: Reservation) =>
        r.discount_percent > 0 ? (
          <span className="text-emerald-600 font-medium">{r.discount_percent}%</span>
        ) : (
          <span className="text-slate-300">-</span>
        ),
      className: "w-20",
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
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (confirm("آیا از لغو این رزرو مطمئن هستید؟")) cancelMutation.mutate(r.id);
            }}
            disabled={cancelMutation.isPending}
            className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors whitespace-nowrap"
          >
            <HiOutlineNoSymbol className="w-3.5 h-3.5" />
            {t("reservation.cancelReservation")}
          </button>
        ) : null,
    },
  ];

  const toolbar = (
    <>
      <div className="flex items-center gap-1.5 flex-wrap flex-1">
        <HiOutlineFunnel className="w-4 h-4 text-slate-400 hidden sm:block" />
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
      <Button
        size="sm"
        onClick={() => navigate("/reservations/new")}
        icon={<HiOutlinePlus className="w-4 h-4" />}
      >
        {t("reservation.create")}
      </Button>
    </>
  );

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-800">{t("reservation.myTitle")}</h1>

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
