import { type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { t } from "@/i18n";
import { HiOutlineChevronUp, HiOutlineChevronDown, HiOutlineInboxStack } from "react-icons/hi2";

export type SortDir = "asc" | "desc";

export interface SortState {
  key: string;
  dir: SortDir;
}

interface Column<T> {
  key: string;
  header: string;
  render: (item: T) => ReactNode;
  className?: string;
  sortable?: boolean;
}

interface Props<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T) => string | number;
  loading?: boolean;
  onRowClick?: (item: T) => void;
  sort?: SortState;
  onSortChange?: (sort: SortState) => void;
  toolbar?: ReactNode;
}

export function Table<T>({ columns, data, keyExtractor, loading, onRowClick, sort, onSortChange, toolbar }: Props<T>) {
  function handleSort(key: string) {
    if (!onSortChange) return;
    if (sort?.key === key) {
      onSortChange({ key, dir: sort.dir === "asc" ? "desc" : "asc" });
    } else {
      onSortChange({ key, dir: "asc" });
    }
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
      {toolbar && (
        <div className="px-4 py-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center gap-3">
          {toolbar}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <span className="inline-block w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-slate-400">{t("common.loading")}</span>
        </div>
      ) : data.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-2">
          <HiOutlineInboxStack className="w-10 h-10 text-slate-200" />
          <span className="text-sm text-slate-400">{t("common.noData")}</span>
        </div>
      ) : (
        <div className="overflow-x-auto overflow-y-hidden">
          <table className="w-full text-sm">
            <thead className="sticky top-0 z-10">
              <tr className="bg-slate-50/80 backdrop-blur-sm border-b border-slate-200">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    onClick={col.sortable ? () => handleSort(col.key) : undefined}
                    className={cn(
                      "px-4 py-3 text-right font-semibold text-slate-500 text-xs uppercase tracking-wide whitespace-nowrap",
                      col.sortable && "cursor-pointer select-none hover:text-slate-700 transition-colors",
                      col.className,
                    )}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {col.header}
                      {col.sortable && (
                        <span className="inline-flex flex-col -my-1">
                          <HiOutlineChevronUp
                            className={cn(
                              "w-3 h-3 -mb-0.5 transition-colors",
                              sort?.key === col.key && sort.dir === "asc"
                                ? "text-primary-600"
                                : "text-slate-300",
                            )}
                          />
                          <HiOutlineChevronDown
                            className={cn(
                              "w-3 h-3 -mt-0.5 transition-colors",
                              sort?.key === col.key && sort.dir === "desc"
                                ? "text-primary-600"
                                : "text-slate-300",
                            )}
                          />
                        </span>
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((item) => (
                <tr
                  key={keyExtractor(item)}
                  onClick={() => onRowClick?.(item)}
                  className={cn(
                    "transition-colors",
                    onRowClick && "cursor-pointer hover:bg-primary-50/60",
                    !onRowClick && "hover:bg-slate-50/60",
                  )}
                >
                  {columns.map((col) => (
                    <td key={col.key} className={cn("px-4 py-3.5 text-slate-700", col.className)}>
                      {col.render(item)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
