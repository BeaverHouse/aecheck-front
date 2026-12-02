"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { MenuOptions } from "../../constants/enum";
import { menuIcons } from "../../constants/menuIcons";
import { useTranslation } from "react-i18next";
import { AppInfo } from "../../constants";
import Loading from "../atoms/Loading";
import { fetchAPI } from "../../util/api";
import { SupportButton } from "../atoms/button/SupportModal";

const cdnURL = process.env.NEXT_PUBLIC_CDN_URL;

// The 3★ characters, which the roster does not hold.
const threeStars = 23;

const ExternalLinks = [
  {
    link: "https://anothereden.wiki",
    label: "wiki",
    desc: "Another Eden Wiki",
  },
  {
    link: "https://altema.jp/anaden/",
    label: "altema",
    desc: "altema.jp",
  },
  {
    link: "https://anothereden.game-info.wiki",
    label: "seesaa",
    desc: "Seesaa Wiki (JP)",
  },
];

const menus = [
  MenuOptions.check,
  MenuOptions.analysis,
  MenuOptions.video,
  "guide",
];

function HomePage() {
  const { t } = useTranslation();
  const { isPending, data } = useQuery({
    queryKey: ["getCharacters"],
    queryFn: () => fetchAPI("character"),
    throwOnError: true,
  });

  if (isPending) return <Loading />;

  const characters = (data as APIResponse<CharacterSummary[]>).data;
  const codes = new Set(characters.map((c) => c.code)).size;
  const character = t("frontend.word.character");

  return (
    <main
      className="ae-main ae-home"
      style={{ "--picture": "url('/bg-home.png')" } as CSSProperties}
    >
      <article className="ae-report" data-read>
        <h1 className="ae-title">
          <i className="ae-cat" />
          {AppInfo.name}
        </h1>
        <div className="ae-sub">Collection tracker for Another Eden</div>
        <div className="ae-stats">
          <div className="ae-stat">
            <b>{codes + threeStars}</b>Total Characters
          </div>
          <div className="ae-stat">
            <b>{codes}</b>
            {character}
          </div>
          <div className="ae-stat">
            <b>{threeStars}</b>3★ {character}
          </div>
        </div>
        <nav className="ae-cards">
          {menus.map((menu) => {
            const Icon = menuIcons[menu];
            return (
              <Link key={menu} className="ae-card" href={`/${menu}`}>
                <Icon />
                {t(`frontend.menu.${menu}`)}
              </Link>
            );
          })}
        </nav>
        <div className="ae-bar" data-middle>
          <SupportButton />
        </div>
        <h2 className="ae-label" data-middle>
          OTHER SITES
        </h2>
        <div className="ae-sites">
          {ExternalLinks.map((site) => (
            <a
              key={site.label}
              className="ae-site"
              href={site.link}
              target="_blank"
              rel="noreferrer"
              title={site.desc}
              aria-label={site.desc}
              style={{
                backgroundImage: `url(${cdnURL}/icon/${site.label}.jpg)`,
              }}
            />
          ))}
        </div>
      </article>
    </main>
  );
}

export default HomePage;
