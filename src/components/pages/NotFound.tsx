import Link from "next/link";
import { useTranslation } from "react-i18next";
import { House } from "lucide-react";

function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <main className="ae-main justify-items-center">
      <h1 className="ae-heading">{t("frontend.notFound")}</h1>
      <img src="/error.png" alt="" className="w-[200px]" />
      <Link className="ae-key" href="/">
        HOME
        <House />
      </Link>
    </main>
  );
}

export default NotFoundPage;
