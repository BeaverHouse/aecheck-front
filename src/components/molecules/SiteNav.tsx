"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";
import { Settings } from "lucide-react";
import useModalStore from "../../store/useModalStore";
import { MenuOptions, ModalType } from "../../constants/enum";
import { menuIcons } from "../../constants/menuIcons";

const pages = ["", MenuOptions.check, MenuOptions.analysis, MenuOptions.video];

function SiteNav({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  const current = usePathname().split("/")[1];
  const setModal = useModalStore((state) => state.setModal);

  return (
    <nav className="ae-nav" onClick={onNavigate}>
      {pages.map((page) => {
        const Icon = menuIcons[page];
        return (
          <Link
            key={page}
            href={`/${page}`}
            aria-current={current === page ? "page" : undefined}
          >
            <Icon />
            {page ? t(`frontend.menu.${page}`) : "HOME"}
          </Link>
        );
      })}
      <button type="button" onClick={() => setModal(ModalType.settings)}>
        <Settings />
        {t("settings.title")}
      </button>
    </nav>
  );
}

export default SiteNav;
