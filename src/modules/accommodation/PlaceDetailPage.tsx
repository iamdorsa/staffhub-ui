import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { t } from "@/i18n";
import {
  getPlace,
  updatePlace,
  listRoomTypes,
  setRooms,
  listPricingRules,
  createPricingRule,
  listOrgAccess,
  setOrgAccess,
  getPlaceRating,
  ratePlace,
  getReservationsCalendar,
  adminCreateReservation,
  listOrgSpecialPlans,
  listUserEligibility,
} from "@/api/accommodation";
import { listOrgs, listUsers } from "@/api/users";
import { useAuthStore } from "@/stores/auth";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ShamsiDatePicker } from "@/components/ui/ShamsiDatePicker";
import { StatusBadge } from "@/components/ui/Badge";
import { formatShamsi, formatPrice } from "@/lib/date";
import { getApiErrorMessage } from "@/lib/api-error";
import type { Place, PlaceRoom, PricingRule, RoomReservationCalendarItem, UserListItem } from "@/types/api";
import toast from "react-hot-toast";
import {
  HiOutlineArrowRight,
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineMapPin,
  HiOutlineStar,
  HiOutlineUserGroup,
  HiOutlineBuildingOffice2,
  HiOutlineCurrencyDollar,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlineCalendarDays,
  HiOutlineMagnifyingGlass,
  HiOutlineSparkles,
  HiOutlineInformationCircle,
} from "react-icons/hi2";

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&h=600&fit=crop&q=80",
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&h=600&fit=crop&q=80",
  "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&h=600&fit=crop&q=80",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&h=600&fit=crop&q=80",
  "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1200&h=600&fit=crop&q=80",
  "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=1200&h=600&fit=crop&q=80",
];

const ROOM_IMAGES: Record<string, string> = {
  ONE_BED: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop&q=80",
  TWO_BED: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400&h=300&fit=crop&q=80",
  DEFAULT: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400&h=300&fit=crop&q=80",
};

function getPlaceImage(place: Place) {
  return place.image_url || FALLBACK_IMAGES[place.id % FALLBACK_IMAGES.length];
}

function RoomCard({
  room,
  pricing,
  onBook,
  marriageOnly,
}: {
  room: PlaceRoom;
  pricing: PricingRule[];
  onBook: () => void;
  isAdmin: boolean;
  marriageOnly?: boolean;
}) {
  const roomPricing = pricing.filter((p) => p.room_type_id === room.room_type.id);
  const employeePrice = roomPricing.find((p) => p.person_group === "EMPLOYEE_FAMILY");
  const guestPrice = roomPricing.find((p) => p.person_group === "GUEST");
  const roomImage = ROOM_IMAGES[room.room_type.key] || ROOM_IMAGES.DEFAULT;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden transition-all hover:shadow-lg">
      <div className="flex flex-col sm:flex-row">
        <div className="sm:w-52 h-40 sm:h-auto relative shrink-0 overflow-hidden">
          <img
            src={roomImage}
            alt={room.name || room.room_type.label}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          {room.is_vip && (
            <div className="absolute top-3 right-3 flex items-center gap-1 bg-amber-400/90 backdrop-blur-sm text-amber-900 text-xs font-bold px-2 py-1 rounded-lg">
              <HiOutlineStar className="w-3 h-3" />
              VIP
            </div>
          )}
        </div>

        <div className="flex-1 p-5 flex flex-col">
          <div className="mb-3">
            <h3 className="text-base font-bold text-slate-800">
              {room.name || room.room_type.label}
            </h3>
            {room.name && (
              <span className="text-xs text-slate-400">{room.room_type.label}</span>
            )}
          </div>

          <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
            <span className="flex items-center gap-1.5">
              <HiOutlineUserGroup className="w-4 h-4 text-slate-400" />
              {t("place.upTo")} {room.capacity ?? room.room_type.max_capacity} {t("place.person")}
            </span>
            <span className="flex items-center gap-1.5">
              <HiOutlineBuildingOffice2 className="w-4 h-4 text-slate-400" />
              {room.total_rooms} {t("place.room")}
            </span>
          </div>

          <div className="mt-auto pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div className="space-y-0.5">
              {employeePrice && (
                <div className="flex items-baseline gap-1.5">
                  <span className="text-lg font-bold text-slate-800">
                    {formatPrice(employeePrice.price_per_night)}
                  </span>
                  <span className="text-xs text-slate-400">/ {t("place.perNight")}</span>
                </div>
              )}
              {guestPrice && (
                <div className="text-xs text-slate-400">
                  {t("pricing.guest")}: {formatPrice(guestPrice.price_per_night)}
                </div>
              )}
              {!employeePrice && !guestPrice && (
                <span className="text-xs text-slate-400">{t("place.noPricing")}</span>
              )}
            </div>

            {marriageOnly ? (
              <Button size="sm" variant="secondary" onClick={onBook} className="w-full sm:w-auto" icon={<HiOutlineSparkles className="w-4 h-4" />}>
                {t("plan.sendPlanRequest")}
              </Button>
            ) : (
              <Button size="sm" onClick={onBook} className="w-full sm:w-auto">
                {t("place.bookNow")}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PlaceDetailPage() {
  const { placeId } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const id = Number(placeId);
  const { isSuperAdmin, roles, orgId, userId } = useAuthStore();
  const isAdmin = isSuperAdmin || roles.includes("ORG_ADMIN");

  const { data: place, isLoading } = useQuery({
    queryKey: ["place", id],
    queryFn: () => getPlace(id).then((r) => r.data),
  });

  const { data: roomTypes } = useQuery({
    queryKey: ["room-types"],
    queryFn: () => listRoomTypes().then((r) => r.data),
  });

  const { data: pricing } = useQuery({
    queryKey: ["pricing", id],
    queryFn: () => listPricingRules(id).then((r) => r.data),
  });

  const { data: orgAccess } = useQuery({
    queryKey: ["org-access", id],
    queryFn: () => listOrgAccess(id).then((r) => r.data),
  });

  const { data: orgs } = useQuery({
    queryKey: ["orgs-all"],
    queryFn: () => listOrgs({ page: 1, page_size: 100 }).then((r) => r.data),
  });

  const { data: ratingSummary } = useQuery({
    queryKey: ["place-rating", id],
    queryFn: () => getPlaceRating(id).then((r) => r.data),
  });

  const { data: orgPlans } = useQuery({
    queryKey: ["org-special-plans", orgId],
    queryFn: () => listOrgSpecialPlans(orgId!).then((r) => r.data),
    enabled: !!orgId && !isAdmin,
  });

  const { data: userEligibility } = useQuery({
    queryKey: ["my-eligibility", userId],
    queryFn: () => listUserEligibility(userId!).then((r) => r.data),
    enabled: !!userId && !isAdmin,
  });

  const hasActivePromotion = orgPlans?.some((p) => p.is_active && (p.place_ids.length === 0 || p.place_ids.includes(id))) || false;
  const hasUnusedMarriageEligibility = userEligibility?.some((e) => e.plan_type === "NEW_MARRIAGE" && !e.is_used && (e.place_ids.length === 0 || e.place_ids.includes(id))) || false;
  const marriageOnly = !isAdmin && hasUnusedMarriageEligibility;

  const [userScore, setUserScore] = useState(0);
  const [hoverScore, setHoverScore] = useState(0);

  const rateMutation = useMutation({
    mutationFn: (score: number) => ratePlace({ place_id: id, score }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["place-rating", id] });
      qc.invalidateQueries({ queryKey: ["place-ratings-summary"] });
      toast.success(t("place.ratingSaved"));
    },
  });

  const [editModal, setEditModal] = useState(false);
  const [editCity, setEditCity] = useState("");
  const [editName, setEditName] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editImageUrl, setEditImageUrl] = useState("");
  const [editActive, setEditActive] = useState(true);

  const [roomModal, setRoomModal] = useState(false);
  const [roomTypeId, setRoomTypeId] = useState("");
  const [roomName, setRoomName] = useState("");
  const [totalRooms, setTotalRooms] = useState("");
  const [roomCapacity, setRoomCapacity] = useState("");
  const [isVip, setIsVip] = useState(false);

  const [priceModal, setPriceModal] = useState(false);
  const [priceForm, setPriceForm] = useState({
    room_type_id: "",
    person_group: "EMPLOYEE_FAMILY",
    price_per_night: "",
    effective_from: "",
    effective_to: "",
  });

  const toggleActiveMutation = useMutation({
    mutationFn: (active: boolean) => updatePlace(id, { is_active: active }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["place", id] });
      qc.invalidateQueries({ queryKey: ["places"] });
    },
  });

  const updatePlaceMutation = useMutation({
    mutationFn: () =>
      updatePlace(id, {
        city: editCity,
        name: editName,
        is_active: editActive,
        address: editAddress || undefined,
        image_url: editImageUrl || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["place", id] });
      setEditModal(false);
      toast.success("اقامتگاه ویرایش شد");
    },
  });

  const setRoomsMutation = useMutation({
    mutationFn: () =>
      setRooms(id, [
        {
          room_type_id: Number(roomTypeId),
          name: roomName || undefined,
          total_rooms: Number(totalRooms),
          capacity: roomCapacity ? Number(roomCapacity) : undefined,
          is_vip: isVip,
        },
      ]),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["place", id] });
      setRoomModal(false);
      setRoomName("");
      setRoomCapacity("");
      toast.success("اتاق ثبت شد");
    },
  });

  const priceMutation = useMutation({
    mutationFn: () =>
      createPricingRule({
        place_id: id,
        room_type_id: Number(priceForm.room_type_id),
        person_group: priceForm.person_group,
        price_per_night: priceForm.price_per_night,
        effective_from: priceForm.effective_from,
        effective_to: priceForm.effective_to || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pricing", id] });
      setPriceModal(false);
      toast.success("تعرفه ایجاد شد");
    },
  });

  const toggleAccessMutation = useMutation({
    mutationFn: ({ orgId, allowed }: { orgId: number; allowed: boolean }) =>
      setOrgAccess(id, { org_id: orgId, is_allowed: allowed }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["org-access", id] });
    },
  });

  // Calendar state
  const today = new Date();
  const [calFromDate, setCalFromDate] = useState(() => {
    return today.toISOString().slice(0, 10);
  });
  const [calToDate, setCalToDate] = useState(() => {
    const d = new Date(today);
    d.setDate(d.getDate() + 6);
    return d.toISOString().slice(0, 10);
  });
  const [expandedCell, setExpandedCell] = useState<string | null>(null);

  const { data: calendarData, isLoading: calLoading } = useQuery({
    queryKey: ["reservations-calendar", id, calFromDate, calToDate],
    queryFn: () => getReservationsCalendar(id, { from_date: calFromDate, to_date: calToDate }).then((r) => r.data),
    enabled: isAdmin && !!calFromDate && !!calToDate,
  });

  const calendarDates = useMemo(() => {
    const dates: string[] = [];
    const start = new Date(calFromDate);
    const end = new Date(calToDate);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      dates.push(d.toISOString().slice(0, 10));
    }
    return dates;
  }, [calFromDate, calToDate]);

  const calendarRows = useMemo(() => {
    if (!calendarData) return [];
    const rowMap = new Map<string, { label: string; isVip: boolean; cells: Map<string, RoomReservationCalendarItem> }>();
    for (const item of calendarData) {
      const key = `${item.room_type_key}-${item.is_vip}`;
      if (!rowMap.has(key)) {
        const label = item.room_type_key === "ONE_BED" ? t("place.oneBed") : item.room_type_key === "TWO_BED" ? t("place.twoBed") : item.room_type_key;
        rowMap.set(key, { label, isVip: item.is_vip, cells: new Map() });
      }
      rowMap.get(key)!.cells.set(item.date, item);
    }
    return Array.from(rowMap.entries());
  }, [calendarData]);

  // Admin reserve state
  const [reserveModal, setReserveModal] = useState(false);
  const [reserveUserSearch, setReserveUserSearch] = useState("");
  const [reserveUserId, setReserveUserId] = useState<number | null>(null);
  const [reserveRoomTypeId, setReserveRoomTypeId] = useState("");
  const [reserveCheckIn, setReserveCheckIn] = useState("");
  const [reserveCheckOut, setReserveCheckOut] = useState("");
  const [reserveIsVip, setReserveIsVip] = useState(false);

  const { data: userSearchResults } = useQuery({
    queryKey: ["users-search", reserveUserSearch],
    queryFn: () => listUsers({ page: 1, page_size: 20, search: reserveUserSearch }).then((r) => r.data),
    enabled: reserveModal && reserveUserSearch.length >= 2,
  });

  const adminReserveMutation = useMutation({
    mutationFn: () =>
      adminCreateReservation({
        user_id: reserveUserId!,
        place_id: id,
        room_type_id: Number(reserveRoomTypeId),
        check_in_date: reserveCheckIn,
        check_out_date: reserveCheckOut,
        is_vip: reserveIsVip,
        status: "APPROVED",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reservations-calendar", id] });
      setReserveModal(false);
      setReserveUserId(null);
      setReserveUserSearch("");
      setReserveRoomTypeId("");
      setReserveCheckIn("");
      setReserveCheckOut("");
      setReserveIsVip(false);
      toast.success(t("place.reserveCreated"));
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ایجاد رزرو")),
  });

  if (isLoading || !place) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-64 bg-slate-200 rounded-2xl" />
        <div className="space-y-4">
          <div className="h-36 bg-slate-100 rounded-2xl" />
          <div className="h-36 bg-slate-100 rounded-2xl" />
        </div>
      </div>
    );
  }

  const totalRoomsCount = place.rooms.reduce((s, r) => s + r.total_rooms, 0);
  const hasVip = place.rooms.some((r) => r.is_vip);

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="relative rounded-2xl overflow-hidden">
        <img
          src={getPlaceImage(place)}
          alt={place.name}
          className="w-full h-52 sm:h-64 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/10" />

        <div className="absolute top-4 right-4 z-10">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/places")}
            className="!bg-white/20 !text-white hover:!bg-white/30 backdrop-blur-sm"
          >
            <HiOutlineArrowRight className="w-4 h-4" />
            <span className="hidden sm:inline">{t("common.back")}</span>
          </Button>
        </div>

        {isAdmin && (
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleActiveMutation.mutate(!place.is_active)}
              disabled={toggleActiveMutation.isPending}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold backdrop-blur-sm transition-all disabled:opacity-60 ${
                place.is_active
                  ? "bg-white/20 text-white hover:bg-white/30"
                  : "bg-amber-400/90 text-amber-900 hover:bg-amber-400"
              }`}
            >
              {place.is_active
                ? <><HiOutlineEyeSlash className="w-3.5 h-3.5" /><span className="hidden sm:inline">{t("place.deactivate")}</span></>
                : <><HiOutlineEye className="w-3.5 h-3.5" /><span className="hidden sm:inline">{t("place.activate")}</span></>
              }
            </button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditCity(place.city);
                setEditName(place.name);
                setEditAddress(place.address || "");
                setEditImageUrl(place.image_url || "");
                setEditActive(place.is_active);
                setEditModal(true);
              }}
              className="!bg-white/20 !text-white hover:!bg-white/30 backdrop-blur-sm"
              icon={<HiOutlinePencilSquare className="w-4 h-4" />}
            >
              <span className="hidden sm:inline">{t("common.edit")}</span>
            </Button>
          </div>
        )}

        <div className="absolute bottom-0 right-0 left-0 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <h1 className="text-2xl sm:text-3xl font-bold text-white">{place.name}</h1>
                {hasActivePromotion && (
                  <span className="flex items-center gap-1 bg-emerald-500/90 text-white text-xs font-bold px-2 py-0.5 rounded-lg">
                    <HiOutlineSparkles className="w-3 h-3" />
                    {t("plan.promotionBadge")}
                  </span>
                )}
                {hasVip && (
                  <span className="flex items-center gap-1 bg-amber-400/90 text-amber-900 text-xs font-bold px-2 py-0.5 rounded-lg">
                    <HiOutlineStar className="w-3 h-3" />
                    VIP
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-white/80 text-sm">
                <span className="flex items-center gap-1.5">
                  <HiOutlineMapPin className="w-4 h-4" />
                  {place.city}{place.address ? ` — ${place.address}` : ""}
                </span>
                <span className="flex items-center gap-1.5">
                  <HiOutlineBuildingOffice2 className="w-4 h-4" />
                  {totalRoomsCount} {t("place.room")}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {ratingSummary && ratingSummary.total_ratings > 0 && (
                <div className="hidden sm:flex items-center gap-1.5 bg-white/15 backdrop-blur-sm px-3 py-1.5 rounded-lg">
                  <HiOutlineStar className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-bold text-white">{ratingSummary.average_score.toFixed(1)}</span>
                  <span className="text-xs text-white/60">({ratingSummary.total_ratings})</span>
                </div>
              )}
              <div className="flex items-center gap-0.5 bg-white/15 backdrop-blur-sm rounded-lg px-2 sm:px-2.5 py-1.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onMouseEnter={() => setHoverScore(s)}
                    onMouseLeave={() => setHoverScore(0)}
                    onClick={() => {
                      setUserScore(s);
                      rateMutation.mutate(s);
                    }}
                    disabled={rateMutation.isPending}
                    className="transition-transform hover:scale-110 p-0.5"
                  >
                    <HiOutlineStar
                      className={`w-4.5 h-4.5 transition-colors ${
                        s <= (hoverScore || userScore)
                          ? "fill-amber-400 text-amber-400"
                          : "text-white/40 hover:text-amber-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Inactive warning */}
      {!place.is_active && isAdmin && (
        <div className="flex items-center gap-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <HiOutlineEyeSlash className="w-5 h-5 text-amber-600 shrink-0" />
          <div className="flex-1 min-w-0">
            <span className="text-sm font-bold text-amber-900">{t("place.inactiveWarning")}</span>
            <p className="text-xs text-amber-700/80 mt-0.5">{t("place.inactiveWarningDesc")}</p>
          </div>
          <button
            type="button"
            onClick={() => toggleActiveMutation.mutate(true)}
            disabled={toggleActiveMutation.isPending}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold rounded-lg transition-colors disabled:opacity-60 shrink-0"
          >
            {t("place.activate")}
          </button>
        </div>
      )}

      {/* Marriage plan notice */}
      {marriageOnly && (
        <div className="flex items-start gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
          <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center shrink-0">
            <HiOutlineSparkles className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-sm font-bold text-emerald-900">{t("plan.promotionBadge")}</span>
            <p className="text-xs text-emerald-700/80 mt-0.5 leading-relaxed">{t("plan.marriageOnlyNotice")}</p>
          </div>
          <Button
            size="sm"
            onClick={() => navigate("/plan-requests")}
            className="shrink-0"
            icon={<HiOutlineSparkles className="w-4 h-4" />}
          >
            {t("plan.sendPlanRequest")}
          </Button>
        </div>
      )}

      {/* Room cards */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-slate-800">{t("place.availableRooms")}</h2>
          {isAdmin && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setRoomModal(true)}
              icon={<HiOutlinePlus className="w-4 h-4" />}
            >
              {t("place.addRoom")}
            </Button>
          )}
        </div>

        {place.rooms.length > 0 ? (
          <div className="space-y-4">
            {place.rooms.map((room, i) => (
              <RoomCard
                key={i}
                room={room}
                pricing={pricing || []}
                isAdmin={isSuperAdmin}
                marriageOnly={marriageOnly}
                onBook={() => marriageOnly ? navigate("/plan-requests") : navigate(`/reservations/new?place=${id}`)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
            <HiOutlineBuildingOffice2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 text-sm mb-4">{t("place.noRoomsYet")}</p>
            {isAdmin && (
              <Button variant="secondary" size="sm" onClick={() => setRoomModal(true)} icon={<HiOutlinePlus className="w-4 h-4" />}>
                {t("place.addRoom")}
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Admin sections */}
      {isAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <Card
            title={t("pricing.title")}
            action={
              <Button variant="secondary" size="sm" onClick={() => setPriceModal(true)} icon={<HiOutlinePlus className="w-4 h-4" />}>
                {t("pricing.createRule")}
              </Button>
            }
          >
            {pricing && pricing.length > 0 ? (
              <div className="space-y-2">
                {pricing.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                        <HiOutlineCurrencyDollar className="w-4 h-4 text-primary-600" />
                      </div>
                      <div>
                        <span className="text-sm font-medium text-slate-700">
                          {p.person_group === "EMPLOYEE_FAMILY" ? t("pricing.employeeFamily") : t("pricing.guest")}
                        </span>
                        <p className="text-xs text-slate-500">
                          {formatShamsi(p.effective_from)}
                          {p.effective_to ? ` - ${formatShamsi(p.effective_to)}` : ` ${t("place.onwards")}`}
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-sm text-slate-800">{formatPrice(p.price_per_night)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400 text-center py-4">{t("common.noData")}</p>
            )}
          </Card>

          <Card title={t("place.orgAccess")}>
            {orgs && orgs.items.length > 0 ? (
              <div className="space-y-2">
                {orgs.items.map((org) => {
                  const access = orgAccess?.find((a) => a.org_id === org.id);
                  const isAllowed = access?.is_allowed ?? false;
                  return (
                    <div
                      key={org.id}
                      className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
                        isAllowed ? "bg-primary-50" : "bg-slate-50"
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <span className={`text-sm font-medium block truncate ${isAllowed ? "text-primary-800" : "text-slate-500"}`}>
                          {org.name}
                        </span>
                        <span className="text-xs text-slate-400">{org.code}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleAccessMutation.mutate({ orgId: org.id, allowed: !isAllowed })}
                        disabled={toggleAccessMutation.isPending}
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-60 ${
                          isAllowed ? "bg-primary-500" : "bg-slate-300"
                        }`}
                      >
                        <span className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                          isAllowed ? "translate-x-1" : "translate-x-6"
                        }`} />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-slate-400 text-center py-4">{t("common.noData")}</p>
            )}
          </Card>
        </div>
      )}

      {/* Reservation Calendar — Admin only */}
      {isAdmin && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-4 sm:px-5 py-3 sm:py-4 border-b border-slate-100 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HiOutlineCalendarDays className="w-5 h-5 text-primary-500" />
                <h3 className="font-semibold text-slate-800">{t("place.reservationCalendar")}</h3>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setReserveModal(true)}
                icon={<HiOutlinePlus className="w-4 h-4" />}
              >
                <span className="hidden sm:inline">{t("place.adminReserve")}</span>
                <span className="sm:hidden">{t("common.new")}</span>
              </Button>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <ShamsiDatePicker value={calFromDate} onChange={(v) => { setCalFromDate(v); setExpandedCell(null); }} className="flex-1 min-w-[130px]" />
              <span className="text-slate-400 text-xs">—</span>
              <ShamsiDatePicker value={calToDate} onChange={(v) => { setCalToDate(v); setExpandedCell(null); }} className="flex-1 min-w-[130px]" />
            </div>
          </div>

          {calLoading ? (
            <div className="h-32 flex items-center justify-center">
              <span className="inline-block w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : calendarRows.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50/80">
                    <th className="sticky right-0 z-10 bg-slate-50 px-3 py-2.5 text-right font-semibold text-slate-500 whitespace-nowrap border-b border-slate-200 min-w-[110px]">
                      {t("place.roomType")}
                    </th>
                    {calendarDates.map((date) => {
                      const shamsi = formatShamsi(date);
                      const dayPart = shamsi.split("/").pop();
                      const monthDay = shamsi.split("/").slice(1).join("/");
                      return (
                        <th key={date} className="px-1 py-2.5 text-center font-medium text-slate-500 border-b border-slate-200 min-w-[58px]">
                          <div className="text-[11px] leading-tight">{monthDay}</div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {calendarRows.map(([rowKey, row]) => (
                    <tr key={rowKey}>
                      <td className="sticky right-0 z-10 bg-white px-3 py-2 font-medium text-slate-700 whitespace-nowrap border-l border-slate-100">
                        <div className="flex items-center gap-1.5">
                          {row.label}
                          {row.isVip && (
                            <span className="bg-amber-100 text-amber-700 text-[9px] font-bold px-1 py-0.5 rounded">VIP</span>
                          )}
                        </div>
                      </td>
                      {calendarDates.map((date) => {
                        const cell = row.cells.get(date);
                        if (!cell) return <td key={date} className="px-1 py-2 text-center text-slate-300">-</td>;
                        const full = cell.available_count <= 0;
                        const hasRes = cell.reservations.length > 0;
                        const cellKey = `${rowKey}-${date}`;
                        const isExpanded = expandedCell === cellKey;
                        return (
                          <td key={date} className="px-1 py-1.5 text-center relative">
                            <button
                              type="button"
                              onClick={() => setExpandedCell(isExpanded ? null : cellKey)}
                              className={`w-full inline-flex flex-col items-center gap-0.5 px-1.5 py-1.5 rounded-lg transition-colors ${
                                full
                                  ? "bg-red-50 text-red-600 hover:bg-red-100"
                                  : hasRes
                                    ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                    : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                              }`}
                            >
                              <span className="font-bold text-sm leading-none">{cell.available_count}</span>
                              <span className="text-[9px] leading-none opacity-70">از {cell.total_rooms}</span>
                            </button>
                            {isExpanded && cell.reservations.length > 0 && (
                              <div className="absolute top-full left-1/2 -translate-x-1/2 z-20 mt-1 w-48 bg-white border border-slate-200 rounded-lg shadow-lg p-2 space-y-1.5">
                                {cell.reservations.map((res) => (
                                  <div key={res.reservation_id} className="flex items-center gap-1.5 text-[11px]">
                                    <StatusBadge status={res.status} className="!px-1.5 !py-0 !text-[9px]" />
                                    <span className="text-slate-600 truncate">{res.user_display_name || `#${res.reservation_id}`}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-10 text-center text-sm text-slate-400">{t("common.noData")}</div>
          )}
        </div>
      )}

      {/* Admin Reserve Modal */}
      <Modal open={reserveModal} onClose={() => setReserveModal(false)} title={t("place.adminReserve")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!reserveUserId) {
              toast.error(t("place.selectUser"));
              return;
            }
            adminReserveMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="text-sm font-medium text-slate-600 block mb-1.5">{t("place.selectUser")}</label>
            <div className="relative">
              <HiOutlineMagnifyingGlass className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={reserveUserSearch}
                onChange={(e) => {
                  setReserveUserSearch(e.target.value);
                  setReserveUserId(null);
                }}
                placeholder={t("place.searchUser")}
                className="w-full h-10 pr-10 pl-3 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            {reserveUserId && (
              <div className="mt-2 flex items-center gap-2 p-2 bg-primary-50 rounded-lg text-sm text-primary-800">
                <HiOutlineUserGroup className="w-4 h-4" />
                <span>{userSearchResults?.items.find((u: UserListItem) => u.id === reserveUserId)?.first_name} {userSearchResults?.items.find((u: UserListItem) => u.id === reserveUserId)?.last_name} ({userSearchResults?.items.find((u: UserListItem) => u.id === reserveUserId)?.username})</span>
              </div>
            )}
            {!reserveUserId && reserveUserSearch.length >= 2 && userSearchResults && (
              <div className="mt-1.5 max-h-48 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
                {userSearchResults.items.length > 0 ? (
                  userSearchResults.items.map((u: UserListItem) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setReserveUserId(u.id);
                        setReserveUserSearch(u.username);
                      }}
                      className="w-full flex items-center justify-between p-2.5 hover:bg-slate-50 text-sm text-right"
                    >
                      <span className="text-slate-700">
                        {u.first_name} {u.last_name}
                      </span>
                      <span className="text-xs text-slate-400" dir="ltr">{u.username}</span>
                    </button>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 text-center py-3">{t("common.noData")}</p>
                )}
              </div>
            )}
          </div>

          <Select
            label={t("place.roomType")}
            value={reserveRoomTypeId}
            onChange={(e) => setReserveRoomTypeId(e.target.value)}
            options={(roomTypes || []).map((rt) => ({ value: String(rt.id), label: rt.label }))}
            placeholder="انتخاب نوع اتاق"
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <ShamsiDatePicker label={t("reservation.checkIn")} value={reserveCheckIn} onChange={setReserveCheckIn} minDate={new Date()} required />
            <ShamsiDatePicker label={t("reservation.checkOut")} value={reserveCheckOut} onChange={setReserveCheckOut} minDate={new Date()} required />
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={reserveIsVip} onChange={(e) => setReserveIsVip(e.target.checked)} className="rounded" />
            {t("place.isVip")}
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" type="button" onClick={() => setReserveModal(false)}>{t("common.cancel")}</Button>
            <Button type="submit" loading={adminReserveMutation.isPending}>{t("common.save")}</Button>
          </div>
        </form>
      </Modal>

      {/* Edit Place Modal */}
      <Modal open={editModal} onClose={() => setEditModal(false)} title={t("place.editPlace")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updatePlaceMutation.mutate();
          }}
          className="space-y-4"
        >
          <Input label={t("place.name")} value={editName} onChange={(e) => setEditName(e.target.value)} required />
          <Input label={t("place.city")} value={editCity} onChange={(e) => setEditCity(e.target.value)} required />
          <Input label={t("place.address")} value={editAddress} onChange={(e) => setEditAddress(e.target.value)} placeholder={t("place.addressPlaceholder")} />
          <Input label={t("place.imageUrl")} value={editImageUrl} onChange={(e) => setEditImageUrl(e.target.value)} placeholder="https://..." dir="ltr" />
          {editImageUrl && (
            <img
              src={editImageUrl}
              alt="preview"
              className="w-full h-32 object-cover rounded-xl border border-slate-200"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          )}
          <button
            type="button"
            onClick={() => setEditActive(!editActive)}
            className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
              editActive ? "border-primary-200 bg-primary-50/50" : "border-amber-200 bg-amber-50/50"
            }`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              editActive ? "bg-primary-100" : "bg-amber-100"
            }`}>
              {editActive ? <HiOutlineEye className="w-5 h-5 text-primary-600" /> : <HiOutlineEyeSlash className="w-5 h-5 text-amber-600" />}
            </div>
            <div className="flex-1 text-right min-w-0">
              <span className={`text-sm font-bold ${editActive ? "text-primary-800" : "text-amber-800"}`}>{t("place.showInListing")}</span>
              <p className="text-xs text-slate-500 mt-0.5">{t("place.showInListingDesc")}</p>
            </div>
            <div className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors shrink-0 ${
              editActive ? "bg-primary-500" : "bg-slate-300"
            }`}>
              <span className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                editActive ? "translate-x-1" : "translate-x-6"
              }`} />
            </div>
          </button>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" type="button" onClick={() => setEditModal(false)}>{t("common.cancel")}</Button>
            <Button type="submit" loading={updatePlaceMutation.isPending}>{t("common.save")}</Button>
          </div>
        </form>
      </Modal>

      {/* Set Rooms Modal */}
      <Modal open={roomModal} onClose={() => setRoomModal(false)} title={t("place.addRoom")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setRoomsMutation.mutate();
          }}
          className="space-y-4"
        >
          <Select
            label={t("place.roomType")}
            value={roomTypeId}
            onChange={(e) => setRoomTypeId(e.target.value)}
            options={(roomTypes || []).map((rt) => ({ value: String(rt.id), label: rt.label }))}
            placeholder="انتخاب نوع اتاق"
            required
          />
          <Input label={t("place.roomName")} value={roomName} onChange={(e) => setRoomName(e.target.value)} placeholder={t("place.roomNamePlaceholder")} />
          <Input label={t("place.totalRooms")} type="number" value={totalRooms} onChange={(e) => setTotalRooms(e.target.value)} required />
          <Input label={t("place.capacity")} type="number" value={roomCapacity} onChange={(e) => setRoomCapacity(e.target.value)} placeholder={t("place.capacityPersons", { count: "" })} />
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={isVip} onChange={(e) => setIsVip(e.target.checked)} className="rounded" />
            {t("place.isVip")}
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" type="button" onClick={() => setRoomModal(false)}>{t("common.cancel")}</Button>
            <Button type="submit" loading={setRoomsMutation.isPending}>{t("common.save")}</Button>
          </div>
        </form>
      </Modal>

      {/* Create Pricing Modal */}
      <Modal open={priceModal} onClose={() => setPriceModal(false)} title={t("pricing.createRule")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            priceMutation.mutate();
          }}
          className="space-y-4"
        >
          <Select
            label={t("place.roomType")}
            value={priceForm.room_type_id}
            onChange={(e) => setPriceForm({ ...priceForm, room_type_id: e.target.value })}
            options={(roomTypes || []).map((rt) => ({ value: String(rt.id), label: rt.label }))}
            placeholder="انتخاب نوع اتاق"
            required
          />
          <Select
            label={t("pricing.personGroup")}
            value={priceForm.person_group}
            onChange={(e) => setPriceForm({ ...priceForm, person_group: e.target.value })}
            options={[
              { value: "EMPLOYEE_FAMILY", label: t("pricing.employeeFamily") },
              { value: "GUEST", label: t("pricing.guest") },
            ]}
          />
          <Input
            label={t("pricing.pricePerNight")}
            type="number"
            value={priceForm.price_per_night}
            onChange={(e) => setPriceForm({ ...priceForm, price_per_night: e.target.value })}
            required
          />
          <ShamsiDatePicker label={t("pricing.effectiveFrom")} value={priceForm.effective_from} onChange={(v) => setPriceForm({ ...priceForm, effective_from: v })} required />
          <ShamsiDatePicker label={t("pricing.effectiveTo")} value={priceForm.effective_to} onChange={(v) => setPriceForm({ ...priceForm, effective_to: v })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" type="button" onClick={() => setPriceModal(false)}>{t("common.cancel")}</Button>
            <Button type="submit" loading={priceMutation.isPending}>{t("common.save")}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
