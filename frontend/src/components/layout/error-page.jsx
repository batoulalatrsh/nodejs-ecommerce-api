"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { State } from "@/components/ui/state";

// @desc Next.js shows it when a page fails, for example without a connection
export default function ErrorPage({ error, retry }) {
  const t = useTranslations("states");
  useEffect(() => console.error(error), [error]);

  return (
    <div className="wrap">
      <div className="mt-6.5 panel">
        <State
          as="h1"
          icon={TriangleAlert}
          title={t("errorTitle")}
          text={t("errorText")}
        >
          <Button onClick={() => retry()}>{t("tryAgain")}</Button>
        </State>
      </div>
    </div>
  );
}
