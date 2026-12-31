import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { SignUpForm } from "@/features/auth/sign-up-form";
import { safeReturnTo } from "@/lib/access";
import { requireAccess } from "@/lib/session";

export async function generateMetadata() {
  const t = await getTranslations("auth");
  return { title: t("createAnAccount") };
}

export default async function SignUpPage({ searchParams }) {
  await requireAccess("/sign-up");
  const t = await getTranslations("auth");
  const returnTo = safeReturnTo((await searchParams).returnTo);

  return (
    <>
      <h1>{t("createAnAccount")}</h1>
      <SignUpForm returnTo={returnTo} />
      <hr className="my-4 border-line" />
      <p className="text-center">
        {t("haveAccount")}{" "}
        <Link
          className="font-medium text-link hover:underline"
          href={
            returnTo
              ? `/sign-in?returnTo=${encodeURIComponent(returnTo)}`
              : "/sign-in"
          }
        >
          {t("signIn")}
        </Link>
      </p>
    </>
  );
}
