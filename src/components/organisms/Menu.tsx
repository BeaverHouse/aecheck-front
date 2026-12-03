"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import ToggleThemeButton from "../atoms/button/ToggleTheme";
import TopNavigateBox from "../atoms/TopNavigateBox";
import LanguageButton from "../atoms/button/Language";
import { AppInfo } from "../../constants";
import AECheckSidebar from "../molecules/Sidebar";
import SiteNav from "../molecules/SiteNav";

const subscribe = () => () => {};

function AECheckMenu() {
  // The language choice reads the language in use, so the header follows it.
  useTranslation();
  // The language and the saved settings exist only in the browser, so the page
  // built ahead of time leaves out what shows them.
  const inBrowser = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <header className="ae-band">
      {inBrowser && <AECheckSidebar />}
      <Link className="ae-brand" href="/" aria-label={AppInfo.name}>
        <i className="ae-cat" />
        <span>{AppInfo.name}</span>
      </Link>
      {inBrowser && (
        <>
          <SiteNav />
          <TopNavigateBox />
          <LanguageButton className="ae-lang" />
          <ToggleThemeButton />
        </>
      )}
    </header>
  );
}

export default AECheckMenu;
