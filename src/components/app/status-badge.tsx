// StatusBadge — semantic color for tenant/user/api-key/audit status.
"use client";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/i18n/use-i18n";

type Status = "active" | "suspended" | "archived" | "invited" | "disabled" | "revoked" | "expired";

const VARIANT: Record<Status, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  invited: "outline",
  suspended: "secondary",
  disabled: "secondary",
  archived: "secondary",
  revoked: "destructive",
  expired: "destructive",
};

interface StatusBadgeProps {
  status: Status;
  /** 覆盖默认文案（如租户域统一「启用/暂停」两态） */
  labels?: Partial<Record<Status, string>>;
}

export function StatusBadge({ status, labels }: StatusBadgeProps) {
  const { t } = useI18n();
  return (
    <Badge variant={VARIANT[status]} className="font-normal">
      {labels?.[status] ?? t(`status.${status}`)}
    </Badge>
  );
}
