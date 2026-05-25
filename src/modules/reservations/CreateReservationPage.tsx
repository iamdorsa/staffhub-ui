import { useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { t } from "@/i18n";
import { listPlaces, createReservation, listUserEligibility, listPricingRules, getDiscountInfo, listUnavailableDates } from "@/api/accommodation";
import { getMe } from "@/api/users";
import { useAuthStore } from "@/stores/auth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ShamsiDatePicker } from "@/components/ui/ShamsiDatePicker";
import { formatPrice } from "@/lib/date";
import type { Place } from "@/types/api";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  HiOutlineArrowRight,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineMapPin,
  HiOutlineCalendarDays,
  HiOutlineUserGroup,
  HiOutlineStar,
  HiOutlineBuildingOffice2,
  HiOutlineCheckCircle,
  HiOutlineInformationCircle,
} from "react-icons/hi2";

interface GuestRow {
  person_type: string;
  name: string;
}

function StepIndicator({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className="flex items-center gap-1.5 sm:gap-2">
          <div
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold transition-colors ${
              i < step
                ? "bg-primary-500 text-white"
                : i === step
                  ? "bg-primary-100 text-primary-700 ring-2 ring-primary-500"
                  : "bg-slate-100 text-slate-400"
            }`}
          >
            {i < step ? <HiOutlineCheckCircle className="w-4 h-4 sm:w-5 sm:h-5" /> : i + 1}
          </div>
          {i < total - 1 && (
            <div
              className={`w-6 sm:w-12 h-0.5 ${i < step ? "bg-primary-500" : "bg-slate-200"}`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=250&fit=crop&q=80",
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=400&h=250&fit=crop&q=80",
  "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=400&h=250&fit=crop&q=80",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400&h=250&fit=crop&q=80",
  "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=400&h=250&fit=crop&q=80",
  "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=400&h=250&fit=crop&q=80",
];

function getPlaceImage(place: Place) {
  return place.image_url || FALLBACK_IMAGES[place.id % FALLBACK_IMAGES.length];
}

function PlaceSelector({
  places,
  selected,
  onSelect,
}: {
  places: Place[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {places.map((p) => {
        const isSelected = String(p.id) === selected;
        const totalRooms = p.rooms.reduce((s, r) => s + r.total_rooms, 0);
        const hasVip = p.rooms.some((r) => r.is_vip);

        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelect(String(p.id))}
            className={`text-right rounded-xl border-2 overflow-hidden transition-all ${
              isSelected
                ? "border-primary-500 shadow-md"
                : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
            }`}
          >
            <div className="relative h-28 overflow-hidden">
              <img
                src={getPlaceImage(p)}
                alt={p.name}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              {isSelected && (
                <div className="absolute top-2 left-2 w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center">
                  <HiOutlineCheckCircle className="w-4 h-4 text-white" />
                </div>
              )}
              {hasVip && (
                <div className="absolute top-2 right-2 flex items-center gap-1 bg-amber-400/90 backdrop-blur-sm text-amber-900 text-xs font-bold px-1.5 py-0.5 rounded-md">
                  <HiOutlineStar className="w-3 h-3" />
                  VIP
                </div>
              )}
              <div className="absolute bottom-2 right-3 left-3">
                <h4 className="font-bold text-white text-sm leading-tight">{p.name}</h4>
                <div className="flex items-center gap-1 text-xs text-white/80 mt-0.5">
                  <HiOutlineMapPin className="w-3 h-3 shrink-0" />
                  {p.city}
                </div>
              </div>
            </div>
            <div className="px-3 py-2.5 flex items-center gap-3">
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <HiOutlineBuildingOffice2 className="w-3.5 h-3.5" />
                {totalRooms} {t("place.room")}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export function CreateReservationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isSuperAdmin, userId } = useAuthStore();

  const preselectedPlace = searchParams.get("place") || "";

  const [step, setStep] = useState(preselectedPlace ? 1 : 0);
  const [placeId, setPlaceId] = useState(preselectedPlace);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [useSpecialPlan, setUseSpecialPlan] = useState(false);
  const [vip, setVip] = useState(false);
  const [guests, setGuests] = useState<GuestRow[]>([]);

  const { data: places } = useQuery({
    queryKey: ["places-all"],
    queryFn: () => listPlaces({ page: 1, page_size: 100 }).then((r) => r.data),
  });

  const { data: me } = useQuery({
    queryKey: ["me"],
    queryFn: () => getMe().then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  });

  const { data: eligibility } = useQuery({
    queryKey: ["my-eligibility", userId],
    queryFn: () => listUserEligibility(userId!).then((r) => r.data),
    enabled: !!userId,
  });

  const { data: pricing } = useQuery({
    queryKey: ["pricing", Number(placeId)],
    queryFn: () => listPricingRules(Number(placeId)).then((r) => r.data),
    enabled: !!placeId,
  });

  const { data: discountInfo } = useQuery({
    queryKey: ["discount-info"],
    queryFn: () => getDiscountInfo().then((r) => r.data),
  });

  const hasEligibility = eligibility?.some((e) => !e.is_used) || false;
  const hasUnusedMarriageEligibility = eligibility?.some((e) => e.plan_type === "NEW_MARRIAGE" && !e.is_used) || false;
  const placeIdNum = placeId ? Number(placeId) : 0;
  const hasUnusedChildEligibility = eligibility?.some((e) =>
    e.plan_type === "NEW_CHILD" && !e.is_used && (e.place_ids.length === 0 || e.place_ids.includes(placeIdNum))
  ) || false;
  const isMarried = me?.profile?.marital_status === "MARRIED";
  const childCount = me?.profile?.number_of_children || 0;
  const selectedPlace = places?.items.find((p) => String(p.id) === placeId);

  const roomCapacity = useMemo(() => {
    if (!selectedPlace) return 8;
    const nonVipRooms = selectedPlace.rooms.filter((r) => !r.is_vip);
    if (nonVipRooms.length === 0) return 8;
    return Math.max(...nonVipRooms.map((r) => r.capacity ?? r.room_type.max_capacity));
  }, [selectedPlace]);

  const defaultRoomTypeId = useMemo(() => {
    if (!selectedPlace) return undefined;
    const target = vip ? selectedPlace.rooms.find((r) => r.is_vip) : selectedPlace.rooms.find((r) => !r.is_vip && r.room_type.key === "ONE_BED");
    return target?.room_type.id;
  }, [selectedPlace, vip]);

  const BOOKING_WINDOW_DAYS = 20;

  const bookingMinDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d;
  }, []);

  const bookingMaxDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + BOOKING_WINDOW_DAYS);
    return d;
  }, []);

  const { data: unavailableDates } = useQuery({
    queryKey: ["unavailable-dates", placeId, vip, defaultRoomTypeId, bookingMinDate.toISOString(), bookingMaxDate.toISOString()],
    queryFn: () =>
      listUnavailableDates(Number(placeId), {
        from_date: bookingMinDate.toISOString().split("T")[0],
        to_date: bookingMaxDate.toISOString().split("T")[0],
        is_vip: vip || undefined,
        room_type_id: defaultRoomTypeId,
      }).then((r) => r.data),
    enabled: !!placeId,
  });

  const disabledDatesSet = useMemo(() => {
    if (!unavailableDates) return undefined;
    return new Set(unavailableDates);
  }, [unavailableDates]);

  const MAX_STAY_NIGHTS = 3;

  const checkOutMinDate = useMemo(() => {
    if (!checkIn) return bookingMinDate;
    const d = new Date(checkIn);
    d.setDate(d.getDate() + 1);
    return d;
  }, [checkIn, bookingMinDate]);

  const checkOutMaxDate = useMemo(() => {
    if (!checkIn) return bookingMaxDate;
    const d = new Date(checkIn);
    d.setDate(d.getDate() + MAX_STAY_NIGHTS);
    const max = new Date(bookingMaxDate);
    return d < max ? d : max;
  }, [checkIn, bookingMaxDate]);

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    const diff = Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [checkIn, checkOut]);

  const nextDiscount = useSpecialPlan ? 0 : (discountInfo?.next_discount_percent ?? 0);

  const estimatedPrice = useMemo(() => {
    if (!pricing || !nights) return null;
    const employeePrice = pricing.find((p) => p.person_group === "EMPLOYEE_FAMILY");
    if (!employeePrice) return null;
    const total = parseFloat(employeePrice.price_per_night) * nights;
    return { total, discounted: total * (1 - nextDiscount / 100) };
  }, [pricing, nights, nextDiscount]);

  const mutation = useMutation({
    mutationFn: () =>
      createReservation({
        place_id: Number(placeId),
        check_in_date: checkIn,
        check_out_date: checkOut,
        guests: guests.map((g) => ({
          person_type: g.person_type,
          name: g.name || undefined,
        })),
        use_special_plan: useSpecialPlan,
        vip,
      }),
    onSuccess: (res) => {
      toast.success("رزرو با موفقیت ثبت شد");
      navigate(`/reservations/${res.data.id}`);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ثبت رزرو")),
  });

  const MAX_PERSONS = roomCapacity;
  const MAX_EXTRA_GUESTS = 2;

  function guestCounts(excludeIndex?: number) {
    let spouse = 0;
    let children = 0;
    let extra = 0;
    guests.forEach((g, i) => {
      if (i === excludeIndex) return;
      if (g.person_type === "SPOUSE") spouse++;
      else if (g.person_type === "CHILD") children++;
      else if (g.person_type === "GUEST") extra++;
    });
    return { spouse, children, extra, total: 1 + guests.length };
  }

  function getOptionsForGuest(index: number) {
    const counts = guestCounts(index);
    const current = guests[index].person_type;
    const opts: { value: string; label: string }[] = [];

    if (isMarried && (counts.spouse < 1 || current === "SPOUSE"))
      opts.push({ value: "SPOUSE", label: t("reservation.spouse") });
    if (counts.children < childCount || current === "CHILD")
      opts.push({ value: "CHILD", label: t("reservation.child") });
    if (counts.extra < MAX_EXTRA_GUESTS || current === "GUEST")
      opts.push({ value: "GUEST", label: t("reservation.guestPerson") });

    return opts;
  }

  function addGuestOfType(type: string) {
    const counts = guestCounts();
    if (counts.total >= MAX_PERSONS) {
      toast.error(`حداکثر ${MAX_PERSONS} نفر در هر رزرو مجاز است`);
      return;
    }
    if (type === "SPOUSE" && counts.spouse >= 1) return;
    if (type === "CHILD" && counts.children >= childCount) return;
    if (type === "GUEST" && counts.extra >= MAX_EXTRA_GUESTS) {
      toast.error(`حداکثر ${MAX_EXTRA_GUESTS} مهمان اضافه مجاز است`);
      return;
    }
    setGuests([...guests, { person_type: type, name: "" }]);
  }

  function addGuest() {
    const counts = guestCounts();
    if (counts.total >= MAX_PERSONS) {
      toast.error(`حداکثر ${MAX_PERSONS} نفر در هر رزرو مجاز است`);
      return;
    }
    const defaultType =
      isMarried && counts.spouse < 1
        ? "SPOUSE"
        : counts.children < childCount
          ? "CHILD"
          : "GUEST";
    addGuestOfType(defaultType);
  }

  function removeGuest(index: number) {
    setGuests(guests.filter((_, i) => i !== index));
  }

  function updateGuest(index: number, field: keyof GuestRow, value: string) {
    setGuests(guests.map((g, i) => (i === index ? { ...g, [field]: value } : g)));
  }

  const canAddSpouse = isMarried && !guests.some((g) => g.person_type === "SPOUSE");
  const canAddChild = guests.filter((g) => g.person_type === "CHILD").length < childCount;
  const canAddGuest = guests.filter((g) => g.person_type === "GUEST").length < MAX_EXTRA_GUESTS;
  const canAddMore = 1 + guests.length < MAX_PERSONS;

  const stepTitles = [
    t("reservation.stepPlace"),
    t("reservation.stepDates"),
    t("reservation.stepGuests"),
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <HiOutlineArrowRight className="w-4 h-4" />
          {t("common.back")}
        </Button>
        <h1 className="text-xl font-bold text-slate-800">{t("reservation.create")}</h1>
      </div>

      {/* Marriage plan notice */}
      {hasUnusedMarriageEligibility && !isSuperAdmin && (
        <div className="flex items-start gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
          <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center shrink-0">
            <HiOutlineStar className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-sm font-bold text-emerald-900">{t("plan.promotionBadge")}</span>
            <p className="text-xs text-emerald-700/80 mt-0.5 leading-relaxed">{t("plan.marriageOnlyNotice")}</p>
          </div>
          <Button
            size="sm"
            onClick={() => navigate("/plan-requests")}
            className="shrink-0"
          >
            {t("plan.sendPlanRequest")}
          </Button>
        </div>
      )}

      {/* Steps */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-6">
          <StepIndicator step={step} total={3} />
          <span className="text-xs sm:text-sm text-slate-500 shrink-0">{stepTitles[step]}</span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (step < 2) {
              setStep(step + 1);
            } else {
              mutation.mutate();
            }
          }}
        >
          {/* Step 0: Choose place */}
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-800">{t("reservation.choosePlace")}</h2>
              <p className="text-sm text-slate-500">{t("reservation.choosePlaceDesc")}</p>

              {places ? (
                <PlaceSelector
                  places={places.items.filter((p) => p.is_active)}
                  selected={placeId}
                  onSelect={(id) => { setPlaceId(id); setUseSpecialPlan(false); }}
                />
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-28 bg-slate-100 rounded-xl animate-pulse" />
                  ))}
                </div>
              )}

              <div className="flex justify-end pt-4">
                <Button type="submit" disabled={!placeId}>
                  {t("common.next")}
                </Button>
              </div>
            </div>
          )}

          {/* Step 1: Dates & options */}
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-slate-800">{t("reservation.chooseDates")}</h2>

              {/* Selected place reminder */}
              {selectedPlace && (
                <div className="flex items-center gap-3 p-3 bg-primary-50 rounded-xl border border-primary-200">
                  <HiOutlineMapPin className="w-5 h-5 text-primary-600 shrink-0" />
                  <div>
                    <span className="text-sm font-medium text-primary-800">{selectedPlace.name}</span>
                    <span className="text-xs text-primary-600 mr-2">{selectedPlace.city}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(0)}
                    className="text-xs text-primary-600 hover:text-primary-800 underline mr-auto"
                  >
                    {t("common.edit")}
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ShamsiDatePicker
                  label={t("reservation.checkIn")}
                  value={checkIn}
                  onChange={(v) => {
                    setCheckIn(v);
                    setCheckOut("");
                  }}
                  minDate={bookingMinDate}
                  maxDate={bookingMaxDate}
                  disabledDates={disabledDatesSet}
                  required
                />
                <ShamsiDatePicker
                  label={t("reservation.checkOut")}
                  value={checkOut}
                  onChange={setCheckOut}
                  minDate={checkOutMinDate}
                  maxDate={checkOutMaxDate}
                  disabledDates={disabledDatesSet}
                  required
                />
              </div>

              {nights > 0 && (
                <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl">
                  <HiOutlineCalendarDays className="w-5 h-5 text-slate-400" />
                  <span className="text-sm text-slate-600">
                    {nights} {t("reservation.nights")}
                  </span>
                  {estimatedPrice && (
                    <>
                      <span className="text-slate-300 mx-1">|</span>
                      <span className="text-sm text-slate-600">
                        {t("reservation.estimatedPrice")}: <strong>{formatPrice(estimatedPrice.discounted)}</strong>
                      </span>
                    </>
                  )}
                </div>
              )}

              {/* Discount tier info */}
              {discountInfo && (
                <div className="flex items-start gap-2 p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                  <HiOutlineInformationCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div className="text-xs text-emerald-700 space-y-0.5">
                    <p>{t("reservation.reservationNumber", { n: discountInfo.usage_count + 1, year: discountInfo.shamsi_year })}</p>
                    <p>
                      {t("reservation.discountTier")}:{" "}
                      <strong>{nextDiscount > 0 ? `${nextDiscount}%` : t("reservation.noDiscount")}</strong>
                    </p>
                    <p className="text-emerald-600">{t("reservation.discountNote")}</p>
                  </div>
                </div>
              )}

              {/* Options */}
              <div className="space-y-3">
                {hasUnusedChildEligibility && (
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-emerald-200 bg-emerald-50/50 cursor-pointer hover:bg-emerald-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={useSpecialPlan}
                      onChange={(e) => setUseSpecialPlan(e.target.checked)}
                      className="w-4 h-4 rounded border-emerald-300 text-emerald-500 focus:ring-emerald-500"
                    />
                    <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center shrink-0">
                      <HiOutlineStar className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium text-emerald-800">{t("plan.useNewChildPlan")}</span>
                      <p className="text-xs text-emerald-600">{t("plan.useNewChildPlanDesc")}</p>
                    </div>
                  </label>
                )}

                {hasUnusedMarriageEligibility && (
                  <div
                    onClick={() => navigate("/plan-requests")}
                    className="flex items-center gap-3 p-3 rounded-xl border border-primary-200 bg-primary-50/50 cursor-pointer hover:bg-primary-50 transition-colors"
                  >
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center shrink-0">
                      <HiOutlineStar className="w-4 h-4 text-primary-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium text-primary-800">{t("plan.useMarriagePlan")}</span>
                      <p className="text-xs text-primary-600">{t("plan.useMarriagePlanDesc")}</p>
                    </div>
                    <span className="text-xs text-primary-600 font-medium shrink-0">{t("plan.submitRequest")} &larr;</span>
                  </div>
                )}

                {isSuperAdmin && (
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-amber-200 bg-amber-50/50 cursor-pointer hover:bg-amber-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={vip}
                      onChange={(e) => setVip(e.target.checked)}
                      className="w-4 h-4 rounded border-amber-300 text-amber-500 focus:ring-amber-500"
                    />
                    <div className="flex items-center gap-2">
                      <HiOutlineStar className="w-4 h-4 text-amber-500" />
                      <span className="text-sm font-medium text-amber-800">{t("reservation.vip")}</span>
                    </div>
                  </label>
                )}
              </div>

              <div className="flex justify-between pt-4">
                <Button variant="ghost" type="button" onClick={() => setStep(0)}>
                  {t("common.previous")}
                </Button>
                <Button type="submit" disabled={!checkIn || !checkOut || nights <= 0}>
                  {t("common.next")}
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Guests & submit */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">{t("reservation.guests")}</h2>
                <p className="text-xs text-slate-500 mt-1">{t("reservation.guestNote")}</p>
              </div>

              {/* Summary bar */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 p-3 bg-slate-50 rounded-xl text-sm text-slate-600">
                <span className="flex items-center gap-1.5">
                  <HiOutlineMapPin className="w-4 h-4 text-slate-400" />
                  {selectedPlace?.name}
                </span>
                <span className="text-slate-300 hidden sm:inline">|</span>
                <span className="flex items-center gap-1.5">
                  <HiOutlineCalendarDays className="w-4 h-4 text-slate-400" />
                  {nights} {t("reservation.nights")}
                </span>
                <span className="text-slate-300 hidden sm:inline">|</span>
                <span className="flex items-center gap-1.5">
                  <HiOutlineUserGroup className="w-4 h-4 text-slate-400" />
                  {1 + guests.length} / {MAX_PERSONS} {t("place.person")}
                </span>
              </div>

              {/* Employee card (auto) */}
              <div className="p-4 bg-primary-50 rounded-xl border border-primary-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center text-white font-bold">
                    {me?.profile?.first_name?.charAt(0) || "?"}
                  </div>
                  <div>
                    <span className="text-sm font-medium text-primary-800">
                      {me?.profile?.first_name} {me?.profile?.last_name}
                    </span>
                    <p className="text-xs text-primary-600">{t("reservation.employee")} ({t("reservation.autoAdded")})</p>
                  </div>
                </div>
              </div>

              {/* Guest rows */}
              {guests.length > 0 && (
                <div className="space-y-3">
                  {guests.map((g, i) => {
                    const typeLabel = g.person_type === "SPOUSE"
                      ? t("reservation.spouse")
                      : g.person_type === "CHILD"
                        ? t("reservation.child")
                        : t("reservation.guestPerson");
                    return (
                      <div key={i} className="p-3 sm:p-4 bg-white rounded-xl border border-slate-200 group">
                        <div className="flex items-center gap-3 mb-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            g.person_type === "SPOUSE"
                              ? "bg-rose-100 text-rose-600"
                              : g.person_type === "CHILD"
                                ? "bg-sky-100 text-sky-600"
                                : "bg-amber-100 text-amber-600"
                          }`}>
                            {i + 1}
                          </div>
                          <span className="text-sm font-medium text-slate-700">{typeLabel}</span>
                          <button
                            type="button"
                            onClick={() => removeGuest(i)}
                            className="mr-auto p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <HiOutlineTrash className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Select
                            label={t("reservation.guestType")}
                            value={g.person_type}
                            onChange={(e) => updateGuest(i, "person_type", e.target.value)}
                            options={getOptionsForGuest(i)}
                          />
                          <Input
                            label={t("reservation.guestName")}
                            value={g.name}
                            onChange={(e) => updateGuest(i, "name", e.target.value)}
                            placeholder={typeLabel}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Quick-add buttons */}
              {canAddMore && (
                <div className="flex flex-wrap gap-2">
                  {canAddSpouse && (
                    <button
                      type="button"
                      onClick={() => addGuestOfType("SPOUSE")}
                      className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl hover:bg-rose-100 transition-colors"
                    >
                      <HiOutlinePlus className="w-3.5 h-3.5" />
                      {t("reservation.spouse")}
                    </button>
                  )}
                  {canAddChild && childCount > 0 && (
                    <button
                      type="button"
                      onClick={() => addGuestOfType("CHILD")}
                      className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-sky-700 bg-sky-50 border border-sky-200 rounded-xl hover:bg-sky-100 transition-colors"
                    >
                      <HiOutlinePlus className="w-3.5 h-3.5" />
                      {t("reservation.child")}
                    </button>
                  )}
                  {canAddGuest && (
                    <button
                      type="button"
                      onClick={() => addGuestOfType("GUEST")}
                      className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-xl hover:bg-amber-100 transition-colors"
                    >
                      <HiOutlinePlus className="w-3.5 h-3.5" />
                      {t("reservation.guestPerson")}
                    </button>
                  )}
                </div>
              )}

              {guests.length === 0 && (
                <div className="flex items-start gap-2 p-3 bg-sky-50 rounded-xl border border-sky-200">
                  <HiOutlineInformationCircle className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-sky-700">{t("reservation.addGuestPrompt")}</p>
                </div>
              )}

              {/* Price summary */}
              {estimatedPrice && (
                <div className="p-4 bg-slate-800 rounded-xl text-white space-y-2">
                  {nextDiscount > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">{t("reservation.totalPrice")}</span>
                      <span className="text-slate-400 line-through">{formatPrice(estimatedPrice.total)}</span>
                    </div>
                  )}
                  {nextDiscount > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-emerald-400">{t("reservation.discountPercent")}</span>
                      <span className="text-emerald-400 font-medium">{nextDiscount}%</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-300">{t("reservation.estimatedTotal")}</span>
                    <span className="text-xl font-bold">{formatPrice(estimatedPrice.discounted)}</span>
                  </div>
                  <p className="text-xs text-slate-400">{t("reservation.priceNote")}</p>
                </div>
              )}

              <div className="flex justify-between pt-4">
                <Button variant="ghost" type="button" onClick={() => setStep(1)}>
                  {t("common.previous")}
                </Button>
                <Button type="submit" loading={mutation.isPending} size="lg">
                  <HiOutlineCheckCircle className="w-5 h-5" />
                  {t("reservation.create")}
                </Button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
