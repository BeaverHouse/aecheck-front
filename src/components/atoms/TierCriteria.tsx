import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const sources = [
  {
    name: "Altema",
    key: "altema",
    url: "https://altema.jp/anaden/charalist-2",
  },
  {
    name: "Game-info Wiki",
    key: "gameinfo",
    url: "https://anothereden.game-info.wiki/d/%a1%da%c6%c3%c0%df%a5%b3%a5%f3%a5%c6%a5%f3%a5%c4%a1%db%c0%b1%a4%ce%cc%b4%a4%ce%a4%ab%a4%b1%a4%e9%a5%ac%a5%a4%a5%c9",
  },
  { name: "AnotherTier", key: "anothertier", url: "https://anothertier.com/" },
];

/** Where the tier comes from, opened from the mark the trigger holds. */
function TierCriteria({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent data-note className="gap-2">
        <b>{t("frontend.tier.criteria.desc")}</b>
        <ul className="ae-dim grid gap-1">
          {sources.map((source) => (
            <li key={source.key}>
              <a
                className="ae-link"
                href={source.url}
                target="_blank"
                rel="noreferrer"
              >
                {source.name}
              </a>
              {" — "}
              {t(`frontend.tier.criteria.${source.key}`)}
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

export default TierCriteria;
