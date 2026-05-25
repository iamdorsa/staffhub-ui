import { type ReactNode } from "react";
import { HiOutlineInboxStack } from "react-icons/hi2";
import { t } from "@/i18n";

interface Props {
  message?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ message, icon, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-400">
      <div className="mb-3">
        {icon || <HiOutlineInboxStack className="w-12 h-12" />}
      </div>
      <p className="text-sm mb-4">{message || t("common.noData")}</p>
      {action}
    </div>
  );
}
