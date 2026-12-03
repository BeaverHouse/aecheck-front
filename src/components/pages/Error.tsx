import { useTranslation } from "react-i18next";
import { RefreshCw, Mail, Info } from "lucide-react";
import LanguageButton from "../atoms/button/Language";

function ErrorPage() {
  const { t } = useTranslation();

  return (
    <main className="ae-main justify-items-center">
      <h1 className="ae-heading">{t("frontend.server.error")}</h1>
      <img src="/error.png" alt="error" className="w-[200px]" />
      <div className="ae-bar" data-middle>
        <button
          type="button"
          className="ae-key"
          onClick={() => window.location.reload()}
        >
          Refresh
          <RefreshCw />
        </button>
        <a
          className="ae-key"
          href="https://status.haulrest.me/status/overall"
          target="_blank"
          rel="noopener noreferrer"
        >
          API Status
          <Info />
        </a>
        <a
          className="ae-key"
          href="mailto:haulrest@gmail.com"
          target="_blank"
          rel="noreferrer"
        >
          E-mail
          <Mail />
        </a>
      </div>
      <LanguageButton />
    </main>
  );
}

export default ErrorPage;
