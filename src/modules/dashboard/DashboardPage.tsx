import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { t } from "@/i18n";
import { getMe } from "@/api/users";
import {
  listPlaces,
  listMyReservations,
  listPricingRules,
  getActiveBanner,
  listBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  listOrgSpecialPlans,
} from "@/api/accommodation";
import { useAuthStore } from "@/stores/auth";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { StatusBadge } from "@/components/ui/Badge";
import { formatShamsi, formatPrice } from "@/lib/date";
import { getApiErrorMessage } from "@/lib/api-error";
import { useNavigate } from "react-router-dom";
import type { Place, PricingRule, Banner } from "@/types/api";
import toast from "react-hot-toast";
import {
  HiOutlineCalendarDays,
  HiOutlineClock,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineMapPin,
  HiOutlineBuildingOffice2,
  HiOutlineStar,
  HiOutlineUserGroup,
  HiOutlineArrowLeft,
  HiOutlinePlusCircle,
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlinePhoto,
  HiOutlineSparkles,
} from "react-icons/hi2";
import { HiOutlineSpeakerphone } from "react-icons/hi";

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

function PlaceCardHome({
  place,
  pricing,
  hasPromotion,
  onClick,
}: {
  place: Place;
  pricing: PricingRule[];
  hasPromotion?: boolean;
  onClick: () => void;
}) {
  const totalRooms = place.rooms.reduce((s, r) => s + r.total_rooms, 0);
  const hasVip = place.rooms.some((r) => r.is_vip);
  const maxCapacity = Math.max(0, ...place.rooms.map((r) => r.capacity ?? r.room_type.max_capacity));
  const cheapest = pricing
    .filter((p) => p.person_group === "EMPLOYEE_FAMILY")
    .sort((a, b) => parseFloat(a.price_per_night) - parseFloat(b.price_per_night))[0];

  return (
    <div
      onClick={onClick}
      className="group bg-white rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border border-slate-100"
    >
      <div className="relative h-44 overflow-hidden">
        <img
          src={getPlaceImage(place)}
          alt={place.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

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
        <div className="flex items-center gap-4 text-sm text-slate-500 mb-3">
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

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          {cheapest ? (
            <div>
              <span className="text-xs text-slate-400">{t("dashboard.startingFrom")}</span>
              <p className="text-sm font-bold text-slate-800">
                {formatPrice(cheapest.price_per_night)}
                <span className="text-xs font-normal text-slate-400 mr-1">/ {t("place.perNight")}</span>
              </p>
            </div>
          ) : (
            <span className="text-xs text-slate-400">{t("place.noPricing")}</span>
          )}
          <span className="text-xs text-primary-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
            {t("dashboard.viewAndBook")} &larr;
          </span>
        </div>
      </div>
    </div>
  );
}

function PlaceCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
      <div className="h-44 bg-slate-200" />
      <div className="px-4 py-3.5 space-y-2">
        <div className="h-4 bg-slate-100 rounded w-2/3" />
        <div className="h-3 bg-slate-100 rounded w-1/3" />
        <div className="h-8 bg-slate-50 rounded w-full mt-2" />
      </div>
    </div>
  );
}

function BannerDisplay({ banner }: { banner: Banner }) {
  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-100">
      {banner.image_url ? (
        <>
          <img
            src={banner.image_url}
            alt={banner.title}
            className="w-full h-40 sm:h-48 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/10" />
          <div className="absolute bottom-0 right-0 left-0 p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-2">
              <HiOutlineSpeakerphone className="w-5 h-5 text-white/80" />
              <h3 className="text-lg font-bold text-white">{banner.title}</h3>
            </div>
            <p className="text-sm text-white/80 leading-relaxed">{banner.text}</p>
          </div>
        </>
      ) : (
        <div className="bg-gradient-to-l from-primary-500 to-primary-600 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0 backdrop-blur-sm">
              <HiOutlineSpeakerphone className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-white mb-1">{banner.title}</h3>
              <p className="text-sm text-white/80 leading-relaxed">{banner.text}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function BannerManagement() {
  const qc = useQueryClient();
  const [formModal, setFormModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const { data: banners, isLoading } = useQuery({
    queryKey: ["banners"],
    queryFn: () => listBanners().then((r) => r.data),
  });

  const saveMut = useMutation({
    mutationFn: () =>
      editingBanner
        ? updateBanner(editingBanner.id, { title, text, image_url: imageUrl || undefined })
        : createBanner({ title, text, image_url: imageUrl || undefined }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["banners"] });
      qc.invalidateQueries({ queryKey: ["active-banner"] });
      setFormModal(false);
      toast.success(editingBanner ? t("banner.bannerUpdated") : t("banner.bannerCreated"));
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا")),
  });

  const toggleMut = useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      updateBanner(id, { is_active: active }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["banners"] });
      qc.invalidateQueries({ queryKey: ["active-banner"] });
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => deleteBanner(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["banners"] });
      qc.invalidateQueries({ queryKey: ["active-banner"] });
      toast.success(t("banner.bannerDeleted"));
    },
  });

  function openCreate() {
    setEditingBanner(null);
    setTitle("");
    setText("");
    setImageUrl("");
    setFormModal(true);
  }

  function openEdit(b: Banner) {
    setEditingBanner(b);
    setTitle(b.title);
    setText(b.text);
    setImageUrl(b.image_url || "");
    setFormModal(true);
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HiOutlineSpeakerphone className="w-4.5 h-4.5 text-slate-400" />
          <h3 className="font-semibold text-slate-800 text-sm">{t("banner.manageBanners")}</h3>
        </div>
        <Button size="sm" onClick={openCreate} icon={<HiOutlinePlus className="w-3.5 h-3.5" />}>
          {t("banner.createBanner")}
        </Button>
      </div>

      {isLoading ? (
        <div className="h-20 flex items-center justify-center">
          <span className="inline-block w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : banners && banners.length > 0 ? (
        <div className="divide-y divide-slate-100">
          {banners.map((b) => (
            <div key={b.id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50/60 transition-colors">
              {b.image_url ? (
                <img src={b.image_url} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                  <HiOutlinePhoto className="w-4 h-4 text-slate-300" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-800 truncate">{b.title}</span>
                  {b.is_active && (
                    <span className="text-[10px] bg-primary-100 text-primary-700 font-medium px-1.5 py-0.5 rounded-full shrink-0">
                      {t("banner.activeBanner")}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 truncate">{b.text}</p>
              </div>
              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleMut.mutate({ id: b.id, active: !b.is_active })}
                  disabled={toggleMut.isPending}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors disabled:opacity-60 ${
                    b.is_active ? "bg-primary-500" : "bg-slate-300"
                  }`}
                  title={b.is_active ? t("banner.deactivate") : t("banner.activate")}
                >
                  <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
                    b.is_active ? "translate-x-0.5" : "translate-x-[18px]"
                  }`} />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(b)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <HiOutlinePencilSquare className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(t("banner.confirmDelete"))) deleteMut.mutate(b.id);
                  }}
                  className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <HiOutlineTrash className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-8 text-center">
          <HiOutlineSpeakerphone className="w-7 h-7 text-slate-200 mx-auto mb-2" />
          <p className="text-xs text-slate-400">{t("banner.noBanners")}</p>
        </div>
      )}

      <Modal
        open={formModal}
        onClose={() => setFormModal(false)}
        title={editingBanner ? t("banner.editBanner") : t("banner.createBanner")}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMut.mutate();
          }}
          className="space-y-4"
        >
          <Input label={t("banner.bannerTitle")} value={title} onChange={(e) => setTitle(e.target.value)} required />
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">{t("banner.bannerText")}</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
              rows={3}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
            />
          </div>
          <Input label={t("banner.imageUrl")} value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." dir="ltr" />
          {imageUrl && (
            <img
              src={imageUrl}
              alt="preview"
              className="w-full h-28 object-cover rounded-lg border border-slate-200"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" type="button" onClick={() => setFormModal(false)}>{t("common.cancel")}</Button>
            <Button type="submit" loading={saveMut.isPending}>{t("common.save")}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { roles, isSuperAdmin, orgId } = useAuthStore();
  const isAdmin = isSuperAdmin || roles.includes("ORG_ADMIN");

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => getMe().then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  });

  const { data: reservations } = useQuery({
    queryKey: ["my-reservations", 1],
    queryFn: () => listMyReservations({ page: 1, page_size: 5 }).then((r) => r.data),
  });

  const { data: placesData, isLoading: placesLoading } = useQuery({
    queryKey: ["places-home"],
    queryFn: () => listPlaces({ page: 1, page_size: 6 }).then((r) => r.data),
  });

  const { data: activeBanner } = useQuery({
    queryKey: ["active-banner"],
    queryFn: () => getActiveBanner().then((r) => r.data),
  });

  const { data: orgPlans } = useQuery({
    queryKey: ["org-special-plans", orgId],
    queryFn: () => listOrgSpecialPlans(orgId!).then((r) => r.data),
    enabled: !!orgId,
  });
  const activePlansList = orgPlans?.filter((p) => p.is_active) || [];

  const activePlaces = (placesData?.items || []).filter((p) => p.is_active);
  const placeIds = activePlaces.map((p) => p.id);

  const pricingQueries = useQuery({
    queryKey: ["pricing-home", placeIds],
    queryFn: async () => {
      const results: Record<number, PricingRule[]> = {};
      await Promise.all(
        placeIds.map(async (pid) => {
          const res = await listPricingRules(pid);
          results[pid] = res.data;
        })
      );
      return results;
    },
    enabled: placeIds.length > 0,
  });

  const pricingMap = pricingQueries.data || {};

  const displayName = user?.profile
    ? `${user.profile.first_name} ${user.profile.last_name}`
    : user?.username || "";

  const roleLabel = roles[0] ? t(`role.${roles[0]}`) : "";

  const stats = [
    {
      label: t("dashboard.pendingReservations"),
      value: reservations?.items.filter((r) => r.status === "PENDING").length || 0,
      icon: <HiOutlineClock className="w-6 h-6" />,
      color: "text-amber-500 bg-amber-50",
    },
    {
      label: t("reservation.approved"),
      value: reservations?.items.filter((r) => r.status === "APPROVED").length || 0,
      icon: <HiOutlineCheckCircle className="w-6 h-6" />,
      color: "text-emerald-500 bg-emerald-50",
    },
    {
      label: t("reservation.rejected"),
      value: reservations?.items.filter((r) => r.status === "REJECTED").length || 0,
      icon: <HiOutlineXCircle className="w-6 h-6" />,
      color: "text-red-500 bg-red-50",
    },
    {
      label: t("reservation.title"),
      value: reservations?.total || 0,
      icon: <HiOutlineCalendarDays className="w-6 h-6" />,
      color: "text-primary-500 bg-primary-50",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
            {t("dashboard.welcome")}، {displayName}
          </h1>
          <p className="text-sm text-slate-500 mt-1">{roleLabel}</p>
        </div>
        <Button
          onClick={() => navigate("/reservations/new")}
          icon={<HiOutlinePlusCircle className="w-5 h-5" />}
          className="w-full sm:w-auto"
        >
          {t("reservation.create")}
        </Button>
      </div>

      {/* Active Banner */}
      {activeBanner && <BannerDisplay banner={activeBanner} />}

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-xl border border-slate-200 shadow-sm p-3 sm:p-4 flex items-center gap-2.5 sm:gap-3"
          >
            <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 ${stat.color}`}>
              {stat.icon}
            </div>
            <div className="min-w-0">
              <p className="text-xl sm:text-2xl font-bold text-slate-800">{stat.value}</p>
              <p className="text-[11px] sm:text-xs text-slate-500 truncate">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Places — modern card style with images */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">{t("dashboard.browseAccommodations")}</h2>
            <p className="text-sm text-slate-500 mt-0.5">{t("dashboard.browseDesc")}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/places")}
          >
            {t("dashboard.viewAll")}
            <HiOutlineArrowLeft className="w-4 h-4" />
          </Button>
        </div>

        {placesLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <PlaceCardSkeleton key={i} />
            ))}
          </div>
        ) : activePlaces.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {activePlaces.map((place) => (
              <PlaceCardHome
                key={place.id}
                place={place}
                pricing={pricingMap[place.id] || []}
                hasPromotion={activePlansList.some((p) => p.place_ids.length === 0 || p.place_ids.includes(place.id))}
                onClick={() => navigate(`/places/${place.id}`)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
            <HiOutlineBuildingOffice2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">{t("dashboard.noPlacesAvailable")}</p>
          </div>
        )}
      </div>

      {/* Recent reservations */}
      <Card title={t("reservation.myTitle")}>
        {reservations?.items.length ? (
          <div className="space-y-2">
            {reservations.items.map((r) => (
              <div
                key={r.id}
                onClick={() => navigate(`/reservations/${r.id}`)}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 bg-primary-50 rounded-xl flex items-center justify-center shrink-0">
                    <HiOutlineCalendarDays className="w-4 h-4 sm:w-5 sm:h-5 text-primary-500" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-700">
                      {t("reservation.title")} #{r.id}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {formatShamsi(r.check_in_date)} - {formatShamsi(r.check_out_date)}
                      <span className="text-slate-300 mx-1.5 hidden sm:inline">|</span>
                      <span className="hidden sm:inline">{r.nights} {t("reservation.nights")}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0 mr-12 sm:mr-0">
                  <span className="text-sm font-medium text-slate-700">
                    {formatPrice(r.final_price)}
                  </span>
                  <StatusBadge status={r.status} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <HiOutlineCalendarDays className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-400 mb-3">{t("dashboard.noReservationsYet")}</p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate("/reservations/new")}
              icon={<HiOutlinePlusCircle className="w-4 h-4" />}
            >
              {t("dashboard.bookFirst")}
            </Button>
          </div>
        )}
      </Card>

      {/* Banner Management — Admin only */}
      {isAdmin && <BannerManagement />}
    </div>
  );
}
