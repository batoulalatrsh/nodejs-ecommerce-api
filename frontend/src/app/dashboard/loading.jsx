import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  const t = useTranslations("common");
  return (
    <div
      role="status"
      aria-label={t("loading")}
      className="grid content-start gap-4 px-3 py-3.5 md:px-6.5 md:py-5"
    >
      <Skeleton className="h-11 w-48" />
      <Skeleton className="h-80" />
    </div>
  );
}
