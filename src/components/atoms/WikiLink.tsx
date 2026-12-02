import { ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LanguageOptions } from "../../constants/enum";

/** The wiki page in the reader's language: the English wiki in English, Seesaa otherwise. */
function WikiLink({
  seesaaURL,
  aewikiURL,
}: {
  seesaaURL?: string;
  aewikiURL?: string;
}) {
  const { i18n } = useTranslation();
  if (!seesaaURL) return null;
  return (
    <a
      className="ae-flat"
      href={i18n.language === LanguageOptions.en ? aewikiURL : seesaaURL}
      target="_blank"
      rel="noreferrer"
      aria-label="Wiki"
      onClick={(e) => e.stopPropagation()}
    >
      <ExternalLink />
    </a>
  );
}

export default WikiLink;
