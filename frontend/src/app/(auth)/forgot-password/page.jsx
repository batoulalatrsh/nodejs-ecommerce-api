import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { RecoverPassword } from "@/features/auth/recover-password";
import { requireAccess } from "@/lib/session";

export async function generateMetadata() {
  const t = await getTranslations("auth");
  return { title: t("recoverTitle") };
}

export default async function ForgotPasswordPage() {
  await requireAccess("/forgot-password");
  const t = await getTranslations("auth");

  return (
    <>
      <RecoverPassword />
      <hr className="my-4 border-line" />
      <p className="text-center">
        <Link href="/sign-in" className="font-medium text-link hover:underline">
          {t("backToSignIn")}
        </Link>
      </p>
    </>
  );
}
