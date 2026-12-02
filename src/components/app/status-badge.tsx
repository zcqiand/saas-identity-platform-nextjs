// StatusBadge — semantic color for tenant/user/api-key/audit status.
import { Badge } from "@/components/ui/badge";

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

// 批 24 simplify（2026-11-07）：默认文案收敛 启用/停用——此前四个页面全靠 labels
// override 传同一份 {active:"启用",suspended:"停用"}，组件默认（活跃/已暂停）零消费。
// 默认翻正后租户/应用/平台用户页 labels 全删；成员页两态折叠仍走 labels 覆盖 disabled。
const LABEL_ZH: Record<Status, string> = {
  active: "启用",
  invited: "已邀请",
  suspended: "停用",
  disabled: "已禁用",
  archived: "已归档",
  revoked: "已吊销",
  expired: "已过期",
};

interface StatusBadgeProps {
  status: Status;
  /** 覆盖默认中文文案（如租户域统一「启用/暂停」两态） */
  labels?: Partial<Record<Status, string>>;
}

export function StatusBadge({ status, labels }: StatusBadgeProps) {
  return (
    <Badge variant={VARIANT[status]} className="font-normal">
      {labels?.[status] ?? LABEL_ZH[status]}
    </Badge>
  );
}
