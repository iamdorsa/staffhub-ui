import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { t } from "@/i18n";
import { listPlaces, createPlace, listAllRatings } from "@/api/accommodation";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAuthStore } from "@/stores/auth";
import { listOrgSpecialPlans } from "@/api/accommodation";
import type { Place, PlaceRatingSummary } from "@/types/api";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  HiOutlinePlus,
  HiOutlineMapPin,
  HiOutlineBuildingOffice2,
  HiOutlineStar,
  HiOutlineMagnifyingGlass,
  HiOutlineUserGroup,
  HiOutlineSparkles,
} from "react-icons/hi2";

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&h=400&fit=crop&q=80",
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600&h=400&fit=crop&q=80",
  "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&h=400&fit=crop&q=80",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&h=400&fit=crop&q=80",
  "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=600&h=400&fit=crop&q=80",
  "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=600&h=400&fit=crop&q=80",
];

function getPlaceImage(place: Place) {
  return place.image_url || FALLBACK_IMAGES[place.id % FALLBACK_IMAGES.length];
}

function PlaceCard({ place, rating, hasPromotion, onClick }: { place: Place; rating?: PlaceRatingSummary; hasPromotion?: boolean; onClick: () => void }) {
  const totalRooms = place.rooms.reduce((sum, r) => sum + r.total_rooms, 0);
  const maxCapacity = place.rooms.length > 0
    ? Math.max(...place.rooms.map((r) => r.capacity ?? r.room_type.max_capacity))
    : 0;
  const hasVip = place.rooms.some((r) => r.is_vip);

  return (
    <div
      onClick={onClick}
      className="group bg-white rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border border-slate-100"
    >
      <div className="relative h-44 sm:h-48 overflow-hidden">
        <img
          src={getPlaceImage(place)}
          alt={place.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        {rating && rating.total_ratings > 0 && (
          <div className="absolute top-3 left-3 flex items-center gap-1 bg-white/95 backdrop-blur-sm text-slate-800 text-xs font-bold px-2.5 py-1.5 rounded-lg shadow-sm">
            <HiOutlineStar className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {rating.average_score.toFixed(1)}
            <span className="text-slate-400 font-normal">({rating.total_ratings})</span>
          </div>
        )}

        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {hasPromotion && (
            <span className="flex items-center gap-1 bg-emerald-500/90 backdrop-blur-sm text-white text-xs font-bold px-2 py-1 rounded-lg">
              <HiOutlineSparkles className="w-3 h-3" />
              {t("plan.promotionBadge")}
            </span>
          )}
          {hasVip && (
            <span className="flex items-center gap-1 bg-amber-400/90 backdrop-blur-sm text-amber-900 text-xs font-bold px-2 py-1 rounded-lg">
              <HiOutlineStar className="w-3 h-3" />
              VIP
            </span>
          )}
          {!place.is_active && (
            <span className="bg-slate-800/80 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-lg">
              {t("common.inactive")}
            </span>
          )}
        </div>

        <div className="absolute bottom-3 right-4 left-4">
          <h3 className="text-lg font-bold text-white leading-tight">{place.name}</h3>
          <div className="flex items-center gap-1.5 text-white/80 text-sm mt-1">
            <HiOutlineMapPin className="w-3.5 h-3.5 shrink-0" />
            {place.city}
          </div>
        </div>
      </div>

      <div className="px-4 py-3.5">
        {place.rooms.length > 0 ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <span className="flex items-center gap-1.5">
                <HiOutlineBuildingOffice2 className="w-4 h-4 text-slate-400" />
                {totalRooms} {t("place.room")}
              </span>
              {maxCapacity > 0 && (
                <span className="flex items-center gap-1.5">
                  <HiOutlineUserGroup className="w-4 h-4 text-slate-400" />
                  {t("place.upTo")} {maxCapacity} {t("place.person")}
                </span>
              )}
            </div>
            <span className="text-xs text-primary-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              {t("place.viewRooms")} &larr;
            </span>
          </div>
        ) : (
          <p className="text-xs text-slate-400">{t("place.noRoomsYet")}</p>
        )}
      </div>
    </div>
  );
}

export function PlacesListPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { isSuperAdmin, roles, orgId } = useAuthStore();
  const isAdmin = isSuperAdmin || roles.includes("ORG_ADMIN");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [modal, setModal] = useState(false);
  const [city, setCity] = useState("");
  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const isActiveParam = isAdmin
    ? statusFilter === "active" ? true : statusFilter === "inactive" ? false : undefined
    : undefined;

  const { data, isLoading } = useQuery({
    queryKey: ["places", page, isActiveParam, search],
    queryFn: () => listPlaces({ page, page_size: 12, is_active: isActiveParam, search: search || undefined }).then((r) => r.data),
  });

  const { data: ratingsData } = useQuery({
    queryKey: ["place-ratings-summary"],
    queryFn: () => listAllRatings().then((r) => r.data),
  });
  const ratingsMap = Object.fromEntries(
    (ratingsData || []).map((r) => [r.place_id, r]),
  );

  const { data: orgPlans } = useQuery({
    queryKey: ["org-special-plans", orgId],
    queryFn: () => listOrgSpecialPlans(orgId!).then((r) => r.data),
    enabled: !!orgId,
  });
  const activePlans = orgPlans?.filter((p) => p.is_active) || [];

  const createMutation = useMutation({
    mutationFn: () => createPlace({ city, name, image_url: imageUrl || undefined }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["places"] });
      setModal(false);
      setCity("");
      setName("");
      setImageUrl("");
      toast.success("اقامتگاه ایجاد شد");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ایجاد اقامتگاه")),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800">{t("place.title")}</h1>
          <p className="text-sm text-slate-500 mt-1">{t("place.subtitle")}</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {isAdmin && (
            <div className="flex items-center bg-slate-100 rounded-lg p-0.5 text-sm">
              {[
                { value: "all", label: t("common.all") },
                { value: "active", label: t("common.active") },
                { value: "inactive", label: t("common.inactive") },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => { setStatusFilter(opt.value); setPage(1); }}
                  className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                    statusFilter === opt.value
                      ? "bg-white text-slate-800 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
          {isAdmin && (
            <Button onClick={() => setModal(true)} icon={<HiOutlinePlus className="w-4 h-4" />} className="w-full sm:w-auto">
              {t("place.createPlace")}
            </Button>
          )}
        </div>
      </div>

      <div className="relative w-full sm:max-w-sm">
        <HiOutlineMagnifyingGlass className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input
          placeholder="جستجوی نام یا شهر..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="pr-9"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
              <div className="h-44 sm:h-48 bg-slate-200" />
              <div className="px-4 py-3.5">
                <div className="h-4 bg-slate-100 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : data && data.items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {data.items.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              rating={ratingsMap[place.id]}
              hasPromotion={activePlans.some((p) => p.place_ids.length === 0 || p.place_ids.includes(place.id))}
              onClick={() => navigate(`/places/${place.id}`)}
            />
          ))}
        </div>
      ) : (
        <EmptyState message={t("place.noPlaces")} />
      )}

      {data && data.total_pages > 1 && (
        <Pagination page={data.page} totalPages={data.total_pages} onPageChange={setPage} />
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={t("place.createPlace")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <Input label={t("place.name")} value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label={t("place.city")} value={city} onChange={(e) => setCity(e.target.value)} required />
          <Input
            label={t("place.imageUrl")}
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://..."
            dir="ltr"
          />
          {imageUrl && (
            <img
              src={imageUrl}
              alt="preview"
              className="w-full h-32 object-cover rounded-xl border border-slate-200"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          )}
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
