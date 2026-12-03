import React from "react";
import { useTranslation } from "react-i18next";
import { Castle } from "lucide-react";
import { AECharacterStyles } from "../../../constants/enum";

const cdnURL = process.env.NEXT_PUBLIC_CDN_URL;

interface MemoirInfoProps {
  characterData: CharacterDetail;
  currentGrastaStep: number;
}

const MemoirInfo: React.FC<MemoirInfoProps> = ({
  characterData,
  currentGrastaStep,
}) => {
  const { t } = useTranslation();
  const bookName = t(`book.${characterData.id}`, "N/A");

  const hasBook = bookName !== "N/A";
  const hasDungeons =
    Array.isArray(characterData.dungeons) && characterData.dungeons.length > 0;

  if (!hasBook && !hasDungeons) return null;

  return (
    <div className="ae-setting">
      <h2 className="ae-label">
        <img src={`${cdnURL}/icon/book.png`} alt="" className="ae-icon" />
        {t("frontend.filter.bookdrop")}
        {characterData.style === AECharacterStyles.four ? " (NS)" : ""}
      </h2>
      {hasBook && (
        <div className="ae-bar">
          <img
            src={`${cdnURL}/icon/grasta${currentGrastaStep}.png`}
            alt="grasta"
            className="size-10"
          />
          <b>{bookName}</b>
        </div>
      )}
      {hasDungeons &&
        characterData.dungeons.map((dun) => {
          const isDungeon = dun.id.startsWith("dungeon0");
          return (
            <div
              key={dun.id}
              className="ae-option"
              data-drop={isDungeon ? "dungeon" : "other"}
            >
              <span>
                <b>
                  {isDungeon && <Castle />}
                  {t(dun.id)}
                </b>
              </span>
              {[
                { url: dun.altemaURL, icon: "altema", name: "Altema" },
                { url: dun.aewikiURL, icon: "wiki", name: "Wiki" },
              ]
                .filter((site) => site.url)
                .map((site) => (
                  <a
                    key={site.icon}
                    className="ae-flat"
                    href={site.url ?? undefined}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={site.name}
                  >
                    <img
                      src={`${cdnURL}/icon/${site.icon}.jpg`}
                      alt=""
                      className="size-8 rounded-full"
                    />
                  </a>
                ))}
            </div>
          );
        })}
    </div>
  );
};

export default MemoirInfo;
