import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  const t = useTranslations("common");
  return (
    <div
      className="wrap grid gap-4 pt-4"
      role="status"
      aria-label={t("loading")}
    >
      <Skeleton className="h-55 md:h-90" />
      <Skeleton className="h-60" />
    </div>
  );
}
