import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import {
  getShamsiYear,
  getShamsiMonth,
  getShamsiDate,
  setShamsiYear,
  setShamsiMonth,
  startOfShamsiMonth,
  endOfShamsiMonth,
  eachDayOfShamsiInterval,
  isTodayShamsi,
  isSameDayShamsi,
  toGregorianString,
  gregorianToShamsiDisplay,
  SHAMSI_MONTHS,
  SHAMSI_WEEKDAYS_SHORT,
} from "@/lib/date";
import {
  HiOutlineChevronRight,
  HiOutlineChevronLeft,
  HiOutlineCalendarDays,
  HiOutlineXMark,
} from "react-icons/hi2";

interface Props {
  label?: string;
  value: string;
  onChange: (gregorianDate: string) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
  className?: string;
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Set<string>;
}

function stripTime(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

const YEAR_RANGE = 80;

export function ShamsiDatePicker({
  label,
  value,
  onChange,
  error,
  required,
  placeholder = "انتخاب تاریخ",
  className,
  minDate,
  maxDate,
  disabledDates,
}: Props) {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => {
    if (value) return new Date(value);
    if (minDate) return new Date(minDate);
    return new Date();
  });
  const [showYearMonth, setShowYearMonth] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [dropdownPos, setDropdownPos] = useState<{ top: number; left: number; width: number }>({ top: 0, left: 0, width: 300 });

  const updateDropdownPos = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const dropdownHeight = 380;
    const spaceBelow = window.innerHeight - rect.bottom;
    const showAbove = spaceBelow < dropdownHeight && rect.top > dropdownHeight;
    setDropdownPos({
      top: showAbove ? rect.top - dropdownHeight - 4 : rect.bottom + 4,
      left: rect.left,
      width: Math.max(rect.width, 280),
    });
  }, []);

  useEffect(() => {
    if (value) {
      setViewDate(new Date(value));
    }
  }, [value]);

  useEffect(() => {
    if (!open) return;
    updateDropdownPos();
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current && !containerRef.current.contains(e.target as Node) &&
        dropdownRef.current && !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setShowYearMonth(false);
      }
    }
    function handleScrollOrResize() {
      updateDropdownPos();
    }
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [open, updateDropdownPos]);

  const monthStart = startOfShamsiMonth(viewDate);
  const monthEnd = endOfShamsiMonth(viewDate);
  const days = eachDayOfShamsiInterval(monthStart, monthEnd);

  const firstDayOfWeek = monthStart.getDay();
  const leadingBlanks = (firstDayOfWeek + 1) % 7;

  const selectedDate = value ? new Date(value) : null;
  const shamsiYear = getShamsiYear(viewDate);
  const shamsiMonth = getShamsiMonth(viewDate);

  const currentShamsiYear = getShamsiYear(new Date());
  const yearOptions: number[] = [];
  for (let y = currentShamsiYear + 5; y >= currentShamsiYear - YEAR_RANGE; y--) {
    yearOptions.push(y);
  }

  const minStripped = minDate ? stripTime(minDate) : null;
  const maxStripped = maxDate ? stripTime(maxDate) : null;

  function isDayDisabled(day: Date): boolean {
    const d = stripTime(day);
    if (minStripped && d < minStripped) return true;
    if (maxStripped && d > maxStripped) return true;
    if (disabledDates) {
      const iso = d.toISOString().split("T")[0];
      if (disabledDates.has(iso)) return true;
    }
    return false;
  }

  function handleSelect(day: Date) {
    if (isDayDisabled(day)) return;
    onChange(toGregorianString(day));
    setOpen(false);
    setShowYearMonth(false);
  }

  function handleClear(e: React.MouseEvent) {
    e.stopPropagation();
    onChange("");
    setOpen(false);
  }

  function handleYearChange(year: number) {
    setViewDate(setShamsiYear(viewDate, year));
  }

  function handleMonthChange(month: number) {
    setViewDate(setShamsiMonth(viewDate, month));
    setShowYearMonth(false);
  }

  function prevMonth() {
    const newMonth = shamsiMonth === 0 ? 11 : shamsiMonth - 1;
    const newYear = shamsiMonth === 0 ? shamsiYear - 1 : shamsiYear;
    let d = setShamsiYear(viewDate, newYear);
    d = setShamsiMonth(d, newMonth);
    setViewDate(d);
  }

  function nextMonth() {
    const newMonth = shamsiMonth === 11 ? 0 : shamsiMonth + 1;
    const newYear = shamsiMonth === 11 ? shamsiYear + 1 : shamsiYear;
    let d = setShamsiYear(viewDate, newYear);
    d = setShamsiMonth(d, newMonth);
    setViewDate(d);
  }

  const displayValue = value ? gregorianToShamsiDisplay(value) : "";
  const todayDisabled = isDayDisabled(new Date());

  return (
    <div ref={containerRef} className={cn("relative flex flex-col gap-1.5", className)}>
      {label && (
        <label className="text-sm font-medium text-slate-600">
          {label}
          {required && <span className="text-red-400 mr-0.5">*</span>}
        </label>
      )}

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "h-10 px-3 rounded-lg border bg-white text-sm text-right flex items-center gap-2 transition-colors",
          "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500",
          error
            ? "border-error focus:ring-error"
            : open
              ? "border-primary-500 ring-2 ring-primary-500"
              : "border-slate-300 hover:border-slate-400",
        )}
      >
        <HiOutlineCalendarDays className="w-4 h-4 text-slate-400 shrink-0" />
        <span className={cn("flex-1 text-right", !displayValue && "text-slate-400")}>
          {displayValue || placeholder}
        </span>
        {value && (
          <span
            onClick={handleClear}
            className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600"
          >
            <HiOutlineXMark className="w-3.5 h-3.5" />
          </span>
        )}
      </button>

      {error && <p className="text-xs text-error">{error}</p>}

      {required && (
        <input
          type="text"
          value={value}
          required
          onChange={() => {}}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
        />
      )}

      {open && createPortal(
        <div
          ref={dropdownRef}
          style={{ position: "fixed", top: dropdownPos.top, left: dropdownPos.left, width: dropdownPos.width, zIndex: 9999 }}
          className="bg-white rounded-xl border border-slate-200 shadow-lg p-3 sm:p-4 min-w-[280px] sm:min-w-[300px] max-w-[calc(100vw-2rem)]"
        >
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={nextMonth}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
            >
              <HiOutlineChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowYearMonth(!showYearMonth)}
              className="text-sm font-bold text-slate-800 hover:text-primary-600 hover:bg-primary-50 px-3 py-1 rounded-lg transition-colors"
            >
              {SHAMSI_MONTHS[shamsiMonth]} {shamsiYear}
            </button>

            <button
              type="button"
              onClick={prevMonth}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
            >
              <HiOutlineChevronLeft className="w-4 h-4" />
            </button>
          </div>

          {showYearMonth ? (
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1.5 block">سال</label>
                <select
                  value={shamsiYear}
                  onChange={(e) => handleYearChange(Number(e.target.value))}
                  className="w-full h-9 px-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-500 mb-1.5 block">ماه</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {SHAMSI_MONTHS.map((name, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleMonthChange(idx)}
                      className={cn(
                        "py-2 rounded-lg text-xs font-medium transition-colors",
                        idx === shamsiMonth
                          ? "bg-primary-500 text-white"
                          : "text-slate-700 hover:bg-slate-100",
                      )}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-7 mb-1">
                {SHAMSI_WEEKDAYS_SHORT.map((d) => (
                  <div
                    key={d}
                    className="text-center text-xs font-medium text-slate-400 py-1"
                  >
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7">
                {Array.from({ length: leadingBlanks }).map((_, i) => (
                  <div key={`blank-${i}`} />
                ))}

                {days.map((day) => {
                  const isSelected = selectedDate && isSameDayShamsi(day, selectedDate);
                  const isCurrentDay = isTodayShamsi(day);
                  const disabled = isDayDisabled(day);
                  const dayNum = getShamsiDate(day);

                  return (
                    <button
                      key={day.toISOString()}
                      type="button"
                      onClick={() => handleSelect(day)}
                      disabled={disabled}
                      className={cn(
                        "h-9 w-full rounded-lg text-sm transition-colors",
                        disabled
                          ? "text-slate-300 cursor-not-allowed"
                          : isSelected
                            ? "bg-primary-500 text-white font-bold"
                            : isCurrentDay
                              ? "bg-primary-50 text-primary-700 font-medium"
                              : "text-slate-700 hover:bg-slate-100",
                      )}
                    >
                      {dayNum}
                    </button>
                  );
                })}
              </div>

              {!todayDisabled && (
                <div className="mt-3 pt-3 border-t border-slate-100 flex justify-center">
                  <button
                    type="button"
                    onClick={() => handleSelect(new Date())}
                    className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                  >
                    امروز
                  </button>
                </div>
              )}
            </>
          )}
        </div>,
        document.body,
      )}
    </div>
  );
}
