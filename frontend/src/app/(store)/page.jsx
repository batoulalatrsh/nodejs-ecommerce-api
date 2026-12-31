import { useTranslations } from "next-intl";

// The home page is built after the catalog, from its product cards
export default function HomePage() {
  const t = useTranslations("common");
  return (
    <div className="wrap pt-4">
      <div className="panel p-5 md:p-7">
        <h1>{t("slogan")}</h1>
        <p className="mt-1 text-quiet">{t("payCash")}</p>
      </div>
    </div>
  );
}
