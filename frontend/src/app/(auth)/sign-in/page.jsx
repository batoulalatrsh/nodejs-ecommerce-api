import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button";
import { SignInForm } from "@/features/auth/sign-in-form";
import { safeReturnTo } from "@/lib/access";
import { requireAccess } from "@/lib/session";

export async function generateMetadata() {
  const t = await getTranslations("auth");
  return { title: t("signIn") };
}

export default async function SignInPage({ searchParams }) {
  await requireAccess("/sign-in");
  const t = await getTranslations("auth");
  const { returnTo: wanted, ended } = await searchParams;
  const returnTo = safeReturnTo(wanted);

  return (
    <>
      <h1>{t("signIn")}</h1>
      {returnTo && (
        <p className="mt-3 rounded-control bg-page px-3 py-2.5 text-note">
          {t(ended ? "sessionEnded" : "signInFirst")}
        </p>
      )}
      <SignInForm returnTo={returnTo} />
      <hr className="my-4 border-line" />
      <p className="mb-2.5 text-center">{t("newHere")}</p>
      <ButtonLink
        look="second"
        className="w-full"
        href={
          returnTo
            ? `/sign-up?returnTo=${encodeURIComponent(returnTo)}`
            : "/sign-up"
        }
      >
        {t("createAnAccount")}
      </ButtonLink>
    </>
  );
}
